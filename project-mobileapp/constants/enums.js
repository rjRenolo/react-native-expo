// Order status constants
export const ORDER_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.PENDING]: 'Pending',
  [ORDER_STATUS.PROCESSING]: 'Processing',
  [ORDER_STATUS.SHIPPED]: 'Shipped',
  [ORDER_STATUS.DELIVERED]: 'Delivered',
  [ORDER_STATUS.CANCELLED]: 'Cancelled',
};

// Support ticket status constants
export const SUPPORT_STATUS = {
  OPEN: 'open',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
};

export const SUPPORT_STATUS_LABELS = {
  [SUPPORT_STATUS.OPEN]: 'Open',
  [SUPPORT_STATUS.IN_PROGRESS]: 'In Progress',
  [SUPPORT_STATUS.RESOLVED]: 'Resolved',
};

// Notification types
export const NOTIFICATION_TYPES = {
  ORDER_PLACED: 'order_placed',
  ORDER_PROCESSING: 'order_processing',
  ORDER_SHIPPED: 'order_shipped',
  ORDER_DELIVERED: 'order_delivered',
  ORDER_CANCELLED: 'order_cancelled',
  REFUND_PROCESSED: 'refund_processed',
  SUPPORT_MESSAGE: 'support_message',
};

// Sender types
export const SENDER_TYPES = {
  CUSTOMER: 'customer',
  ADMIN: 'admin',
};

// View modes
export const VIEW_MODES = {
  GRID: 'grid',
  LIST: 'list',
};

// Sort options
export const SORT_OPTIONS = {
  CREATED_AT: 'createdAt',
  PRICE: 'price',
  NAME: 'name',
  RATING: 'rating',
};

export const SORT_ORDERS = {
  ASC: 'asc',
  DESC: 'desc',
};
