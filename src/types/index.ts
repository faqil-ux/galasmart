export type CategoryType = 
  | 'semua'
  | 'sembako'
  | 'listrik'
  | 'snack'
  | 'minuman'
  | 'perawatan'
  | 'rumah-tangga'
  | 'alat-tulis';

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  date: string;
  comment: string;
  isVerifiedBuyer: boolean;
  helpfulCount: number;
  hasUserVoted?: boolean;
  images?: string[];
}

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: CategoryType;
  price: number;
  originalPrice?: number;
  stock: number;
  lowStockThreshold: number;
  description: string;
  specifications: Record<string, string>;
  image: string;
  secondaryImage?: string;
  rating: number;
  reviewCount: number;
  soldCount: number;
  isFeatured?: boolean;
  tags?: string[];
  unit: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = 'qris' | 'va_bca' | 'va_mandiri' | 'va_bri' | 'gopay' | 'ovo' | 'dana' | 'credit_card';

export type OrderStatus = 
  | 'menunggu_pembayaran'
  | 'diproses'
  | 'dikirim'
  | 'selesai'
  | 'dibatalkan';

export interface OrderStatusTimeline {
  status: OrderStatus;
  timestamp: string;
  description: string;
  location?: string;
}

export interface ShippingDetails {
  courier: string;
  service: string;
  cost: number;
  estimatedDelivery: string;
  trackingNumber: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: {
    street: string;
    city: string;
    province: string;
    postalCode: string;
    note?: string;
  };
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'unpaid' | 'paid' | 'refunded' | 'expired';
  paymentReference: string;
  orderStatus: OrderStatus;
  createdAt: string;
  timeline: OrderStatusTimeline[];
  isReviewed?: boolean;
}

export type UserRole = 'customer' | 'kasir' | 'staff_gudang' | 'owner' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  address: string;
  avatar?: string;
  is2FAEnabled: boolean;
}

export interface PushNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  type: 'order' | 'shipping' | 'stock' | 'system' | 'promo';
  orderId?: string;
}

export interface EmailNotification {
  id: string;
  recipientEmail: string;
  subject: string;
  previewText: string;
  htmlContent: string;
  timestamp: string;
  orderId: string;
  isOpened: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'support';
  senderName: string;
  text: string;
  timestamp: string;
  orderReference?: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minPurchase: number;
  maxDiscount?: number;
  description: string;
}

export interface PriceAlertSubscription {
  id: string;
  productId: string;
  productTitle: string;
  email: string;
  subscribedAt: string;
  initialPrice: number;
}

