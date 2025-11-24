export interface User {
  uid: string;
  email: string;
  displayName: string;
  phoneNumber?: string;
  photoURL?: string;
  role: 'customer' | 'admin' | 'product_manager' | 'order_manager';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  emailVerified: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  images: string[];
  rating: number;
  reviewCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: OrderItem[];
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  shippingAddress: Address;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  statusHistory: StatusHistoryItem[];
  deliveryEstimate: string;
  trackingNumber?: string;
  createdAt: Date;
  updatedAt: Date;
  cancelledAt?: Date;
  cancelReason?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Address {
  name: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
  phoneNumber: string;
}

export interface PaymentMethod {
  cardLast4: string;
  cardType: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface StatusHistoryItem {
  status: OrderStatus;
  timestamp: Date;
  updatedBy: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  createdAt: Date;
  productCount?: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface Refund {
  id: string;
  orderId: string;
  userId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'processed' | 'rejected';
  processedBy?: string;
  processedAt?: Date;
  createdAt: Date;
}

export interface SupportTicket {
  id: string;
  ticketId: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'open' | 'in_progress' | 'resolved';
  assignedTo?: string;
  messages: SupportMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SupportMessage {
  senderId: string;
  senderName: string;
  senderType: 'customer' | 'admin';
  message: string;
  timestamp: Date;
}

export interface AuditLog {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  entityType: 'product' | 'order' | 'user' | 'refund';
  entityId: string;
  details: any;
  timestamp: Date;
}

export interface InventoryHistory {
  id: string;
  productId: string;
  productName: string;
  action: 'added' | 'removed' | 'adjusted' | 'order_placed' | 'order_cancelled';
  quantityChange: number;
  previousStock: number;
  newStock: number;
  reason: string;
  performedBy: string;
  orderId?: string;
  timestamp: Date;
}
