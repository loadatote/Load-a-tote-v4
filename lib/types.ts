export const PRICING_WINDOWS = ['1d', '3d', '7d', '14d', '30d', '60d'] as const;
export type PricingWindow = (typeof PRICING_WINDOWS)[number];

export const ORDER_STATUSES = [
  'new',
  'processing',
  'ready',
  'out_for_delivery',
  'completed',
  'cancelled'
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type NotifyMethod = 'email' | 'sms';
export type PaymentMethod = 'invoice' | 'pay_on_delivery';

export type CartItem = {
  productId: string;
  quantity: number;
};

export type CartState = {
  items: CartItem[];
  rentalWindow: PricingWindow;
};

export type ToteProduct = {
  id: string;
  name: string;
  size: string;
  description: string;
  image: string;
  daily: number;
  threeDay: number;
  sevenDay: number;
  fourteenDay: number;
  thirtyDay: number;
  sixtyDay: number;
  isOutOfStock: boolean;
};

export type ProductDatabaseRow = {
  id: string;
  name: string;
  size: string;
  description: string;
  image?: string;
  image_url?: string;
  daily: number | string;
  three_day: number | string;
  seven_day: number | string;
  fourteen_day: number | string;
  thirty_day: number | string;
  sixty_day: number | string;
  is_out_of_stock: boolean;
  sort_order?: number;
  created_at?: string;
  updated_at?: string;
};

export type CheckoutPayload = {
  customerName: string;
  email: string;
  phone: string;
  notifyMethod: NotifyMethod;
  billingName: string;
  billingAddress: string;
  billingCity: string;
  billingState: string;
  billingZip: string;
  deliveryInstructions: string;
  rentalWindow: PricingWindow;
  paymentMethod: PaymentMethod;
  items: CartItem[];
};

export type OrderRecord = {
  id: string;
  order_number: number;
  public_token: string;
  customer_user_id: string | null;
  customer_name: string;
  email: string;
  phone: string | null;
  notify_method: NotifyMethod;
  billing_name: string;
  billing_address: string;
  billing_city: string;
  billing_state: string;
  billing_zip: string;
  delivery_instructions: string | null;
  rental_window: PricingWindow;
  payment_method: PaymentMethod;
  status: OrderStatus;
  owner_note: string | null;
  total_amount: number | string;
  created_at: string;
  updated_at: string;
};

export type OrderItemRecord = {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_size: string;
  quantity: number;
  unit_price: number | string;
  line_total: number | string;
  created_at: string;
};

export type NotificationRecord = {
  id: string;
  order_id: string | null;
  recipient_type: 'owner' | 'customer';
  recipient_email: string | null;
  recipient_phone: string | null;
  channel: 'in_app' | 'email' | 'sms';
  subject: string | null;
  message: string;
  delivery_status: 'stored' | 'sent' | 'failed';
  read_at: string | null;
  created_at: string;
};

export type OrderDetail = {
  order: OrderRecord;
  items: OrderItemRecord[];
};

export type CustomerSummary = {
  email: string;
  customerName: string;
  phone: string | null;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
};

export type OwnerDashboardData = {
  totals: {
    all: number;
    new: number;
    processing: number;
    ready: number;
    outForDelivery: number;
    completed: number;
    cancelled: number;
    revenue: number;
  };
  recentOrders: OrderRecord[];
  notifications: NotificationRecord[];
};

export type ReportData = {
  totalOrders: number;
  totalRevenue: number;
  averageOrder: number;
  byStatus: Record<OrderStatus, number>;
  ordersThisMonth: number;
  revenueThisMonth: number;
};
