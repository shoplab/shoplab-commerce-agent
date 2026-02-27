export interface NormalizedEvent {
  event_type: string;
  timestamp: number;
  normalized: {
    product?: NormalizedProduct;
    order?: NormalizedOrder;
    inventory?: NormalizedInventory;
    review?: NormalizedReview;
    customer?: NormalizedCustomer;
  };
}

export interface NormalizedProduct {
  external_id: string;
  sku: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  compare_at_price?: number;
  category?: string;
  subcategory?: string;
  tags?: string[];
  tracked: boolean;
  inventory_quantity?: number;
  image_url?: string;
  images?: string[];
  status: "active" | "draft" | "archived";
  published: boolean;
  supplier?: string;
  brand?: string;
  weight?: number;
}

export interface NormalizedOrder {
  external_id: string;
  order_number: string;
  customer_id?: string;
  customer_email: string;
  customer_name?: string;
  line_items: Array<{
    sku: string;
    product_name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  currency: string;
  status: string;
  fulfillment_status?: string;
  payment_status?: string;
  shipping_address?: {
    name?: string;
    address1: string;
    address2?: string;
    city: string;
    state?: string;
    postal_code: string;
    country: string;
    phone?: string;
  };
  billing_address?: {
    name?: string;
    address1: string;
    address2?: string;
    city: string;
    state?: string;
    postal_code: string;
    country: string;
    phone?: string;
  };
  tracking_number?: string;
  carrier?: string;
}

export interface NormalizedInventory {
  product_id?: string;
  sku: string;
  location_id?: string;
  location_name?: string;
  quantity: number;
  available: number;
  reserved: number;
  incoming?: number;
  low_stock_threshold?: number;
}

export interface NormalizedReview {
  external_id: string;
  product_id: string;
  sku: string;
  rating: number;
  title?: string;
  text: string;
  reviewer_name?: string;
  reviewer_email?: string;
  verified_purchase: boolean;
}

export interface NormalizedCustomer {
  external_id: string;
  email: string;
  name?: string;
  phone?: string;
  accepts_marketing: boolean;
}

export interface PlatformAdapter {
  platform: string;
  supportedEventTypes: string[];
  verifySignature(body: string, signature: string, secret: string): boolean;
  parseEvent(eventType: string, payload: unknown): NormalizedEvent;
}
