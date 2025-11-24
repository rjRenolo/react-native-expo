// Push Notification API URL
const PUSH_API_URL = 'http://localhost:3001/api';

/**
 * Send a push notification to a single device via API
 * @param pushToken - Expo push token of the recipient
 * @param title - Notification title
 * @param body - Notification body/message
 * @param data - Additional data to send with the notification
 * @returns Response from the API
 */
export const sendPushNotification = async (
  pushToken: string,
  title: string,
  body: string,
  data: Record<string, any> = {}
): Promise<any> => {
  try {
    const response = await fetch(`${PUSH_API_URL}/send-notification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pushToken,
        title,
        body,
        data
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      console.error('❌ Push notification API error:', result.error);
      return null;
    }

    console.log('✅ Push notification sent:', result);
    return result;
  } catch (error) {
    console.error('❌ Error calling push notification API:', error);
    return null;
  }
};

/**
 * Send push notifications to multiple devices in batches via API
 * @param notifications - Array of notification objects
 * @returns Response from the API
 */
export const sendBatchPushNotifications = async (
  notifications: Array<{
    pushToken: string;
    title: string;
    body: string;
    data?: Record<string, any>;
  }>
): Promise<any> => {
  try {
    const response = await fetch(`${PUSH_API_URL}/send-batch-notifications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ notifications })
    });

    const result = await response.json();
    
    if (!response.ok) {
      console.error('❌ Batch notification API error:', result.error);
      return null;
    }

    console.log('✅ Batch notifications sent:', result);
    return result;
  } catch (error) {
    console.error('❌ Error calling batch notification API:', error);
    return null;
  }
};

/**
 * Helper function to send order update notification
 * @param pushToken - User's Expo push token
 * @param orderId - Order ID
 * @param status - New order status
 */
export const sendOrderUpdateNotification = async (
  pushToken: string,
  orderId: string,
  status: string
): Promise<any> => {
  try {
    console.log('📡 Sending order notification to API...');
    console.log('   URL:', `${PUSH_API_URL}/send-order-notification`);
    console.log('   Push Token:', pushToken);
    console.log('   Order ID:', orderId);
    console.log('   Status:', status);

    const response = await fetch(`${PUSH_API_URL}/send-order-notification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pushToken,
        orderId,
        status
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      console.error('❌ Order notification API error:', result.error);
      return null;
    }

    console.log('✅ Order notification API response:', result);
    return result;
  } catch (error) {
    console.error('❌ Error calling order notification API:', error);
    console.error('   Make sure push notification API is running on port 3001');
    return null;
  }
};

/**
 * Helper function to send support message notification
 * @param pushToken - User's Expo push token
 * @param ticketId - Support ticket ID
 * @param senderName - Name of the admin who sent the message
 * @param messagePreview - Preview of the message content
 */
export const sendSupportMessageNotification = async (
  pushToken: string,
  ticketId: string,
  senderName: string,
  messagePreview: string
): Promise<any> => {
  try {
    const response = await fetch(`${PUSH_API_URL}/send-support-notification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pushToken,
        ticketId,
        senderName,
        messagePreview
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      console.error('❌ Support notification API error:', result.error);
      return null;
    }

    console.log('✅ Support notification sent:', result);
    return result;
  } catch (error) {
    console.error('❌ Error calling support notification API:', error);
    return null;
  }
};
