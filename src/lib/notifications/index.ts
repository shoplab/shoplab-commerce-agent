export interface NotificationPayload {
  title: string;
  message: string;
  severity: "info" | "warning" | "critical";
  alertId: string;
  tenantId: string;
  metadata?: Record<string, unknown>;
}

export async function sendNotification(
  channels: string[],
  payload: NotificationPayload,
  config: {
    emails?: string[];
    slack_webhook?: string;
    custom_webhook?: string;
  }
): Promise<{ sent: string[]; failed: string[] }> {
  const sent: string[] = [];
  const failed: string[] = [];

  for (const channel of channels) {
    try {
      switch (channel) {
        case "email":
          if (config.emails?.length) {
            await sendEmail(config.emails, payload);
            sent.push("email");
          }
          break;
        case "slack":
          if (config.slack_webhook) {
            await sendSlack(config.slack_webhook, payload);
            sent.push("slack");
          }
          break;
        case "webhook":
          if (config.custom_webhook) {
            await sendWebhook(config.custom_webhook, payload);
            sent.push("webhook");
          }
          break;
        default:
          console.warn(`Unknown notification channel: ${channel}`);
      }
    } catch (error) {
      console.error(`Failed to send ${channel} notification:`, error);
      failed.push(channel);
    }
  }

  return { sent, failed };
}

async function sendEmail(
  recipients: string[],
  payload: NotificationPayload
): Promise<void> {
  // In production, integrate with SendGrid, Resend, or similar
  // For now, log the notification
  console.log(
    `[EMAIL] To: ${recipients.join(", ")} | ${payload.title}: ${payload.message}`
  );

  // Example SendGrid/Resend integration:
  // await resend.emails.send({
  //   from: 'alerts@shoplab.ai',
  //   to: recipients,
  //   subject: `[${payload.severity.toUpperCase()}] ${payload.title}`,
  //   html: formatEmailHtml(payload),
  // });
}

async function sendSlack(
  webhookUrl: string,
  payload: NotificationPayload
): Promise<void> {
  const severityEmoji: Record<string, string> = {
    info: ":information_source:",
    warning: ":warning:",
    critical: ":rotating_light:",
  };

  const slackPayload = {
    text: `${severityEmoji[payload.severity] ?? ""} *${payload.title}*`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `${payload.severity.toUpperCase()}: ${payload.title}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: payload.message,
        },
      },
    ],
  };

  await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(slackPayload),
  });
}

async function sendWebhook(
  url: string,
  payload: NotificationPayload
): Promise<void> {
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      event: "alert",
      ...payload,
      timestamp: Date.now(),
    }),
  });
}
