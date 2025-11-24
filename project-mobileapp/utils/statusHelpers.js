import { Colors } from '../constants/theme';
import { ORDER_STATUS, SUPPORT_STATUS, NOTIFICATION_TYPES } from '../constants/enums';

// Get status color for orders
export const getOrderStatusColor = (status) => {
  switch (status) {
    case ORDER_STATUS.PENDING:
      return Colors.warning;
    case ORDER_STATUS.PROCESSING:
      return Colors.info;
    case ORDER_STATUS.SHIPPED:
      return Colors.primary;
    case ORDER_STATUS.DELIVERED:
      return Colors.success;
    case ORDER_STATUS.CANCELLED:
      return Colors.danger;
    default:
      return Colors.textLight;
  }
};

// Get status color for support tickets
export const getSupportStatusColor = (status) => {
  switch (status) {
    case SUPPORT_STATUS.OPEN:
      return Colors.warning;
    case SUPPORT_STATUS.IN_PROGRESS:
      return Colors.primary;
    case SUPPORT_STATUS.RESOLVED:
      return Colors.success;
    default:
      return Colors.textLight;
  }
};

// Get notification icon
export const getNotificationIcon = (type) => {
  switch (type) {
    case NOTIFICATION_TYPES.ORDER_PLACED:
      return { name: 'checkmark-circle', color: Colors.success };
    case NOTIFICATION_TYPES.ORDER_PROCESSING:
    case NOTIFICATION_TYPES.ORDER_SHIPPED:
      return { name: 'rocket', color: Colors.info };
    case NOTIFICATION_TYPES.ORDER_DELIVERED:
      return { name: 'gift', color: Colors.success };
    case NOTIFICATION_TYPES.ORDER_CANCELLED:
      return { name: 'close-circle', color: Colors.danger };
    case NOTIFICATION_TYPES.REFUND_PROCESSED:
      return { name: 'cash', color: Colors.success };
    case NOTIFICATION_TYPES.SUPPORT_MESSAGE:
      return { name: 'chatbubbles', color: Colors.primary };
    default:
      return { name: 'notifications', color: Colors.primary };
  }
};
