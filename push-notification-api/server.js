import express from 'express';
import cors from 'cors';
import { Expo } from 'expo-server-sdk';

const app = express();
const expo = new Expo();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

/**
 * POST /api/send-notification
 * Send a push notification to a single device
 * 
 * Body:
 * {
 *   "pushToken": "ExponentPushToken[...]",
 *   "title": "Notification Title",
 *   "body": "Notification body message",
 *   "data": { "orderId": "123", "type": "order_update" }
 * }
 */
app.post('/api/send-notification', async (req, res) => {
  try {
    const { pushToken, title, body, data } = req.body;

    // Validate request
    if (!pushToken || !title || !body) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: pushToken, title, body'
      });
    }

    // Check that the push token is valid
    if (!Expo.isExpoPushToken(pushToken)) {
      return res.status(400).json({
        success: false,
        error: `Push token ${pushToken} is not a valid Expo push token`
      });
    }

    // Construct the message
    const message = {
      to: pushToken,
      sound: 'default',
      title: title,
      body: body,
      data: data || {},
      priority: 'high',
      channelId: 'default',
    };

    // Send the notification
    const ticketChunk = await expo.sendPushNotificationsAsync([message]);
    
    console.log('✅ Push notification sent:', ticketChunk[0]);

    res.json({
      success: true,
      ticket: ticketChunk[0]
    });

  } catch (error) {
    console.error('❌ Error sending push notification:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/send-batch-notifications
 * Send push notifications to multiple devices
 * 
 * Body:
 * {
 *   "notifications": [
 *     {
 *       "pushToken": "ExponentPushToken[...]",
 *       "title": "Title 1",
 *       "body": "Body 1",
 *       "data": {}
 *     },
 *     ...
 *   ]
 * }
 */
app.post('/api/send-batch-notifications', async (req, res) => {
  try {
    const { notifications } = req.body;

    if (!notifications || !Array.isArray(notifications)) {
      return res.status(400).json({
        success: false,
        error: 'notifications array is required'
      });
    }

    // Filter valid messages
    const messages = notifications
      .filter(notif => Expo.isExpoPushToken(notif.pushToken))
      .map(notif => ({
        to: notif.pushToken,
        sound: 'default',
        title: notif.title,
        body: notif.body,
        data: notif.data || {},
        priority: 'high',
        channelId: 'default',
      }));

    if (messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid push tokens provided'
      });
    }

    // Send in chunks
    const chunks = expo.chunkPushNotifications(messages);
    const tickets = [];

    for (const chunk of chunks) {
      const ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    }

    console.log(`✅ Sent ${messages.length} notifications`);

    res.json({
      success: true,
      sent: messages.length,
      tickets: tickets
    });

  } catch (error) {
    console.error('❌ Error sending batch notifications:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/send-order-notification
 * Helper endpoint for order status updates
 */
app.post('/api/send-order-notification', async (req, res) => {
  try {
    const { pushToken, orderId, status } = req.body;

    if (!pushToken || !orderId || !status) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: pushToken, orderId, status'
      });
    }

    const statusMessages = {
      pending: 'Your order has been received and is being processed',
      processing: 'Your order is being prepared for shipment',
      shipped: 'Your order has been shipped and is on its way',
      delivered: 'Your order has been delivered',
      cancelled: 'Your order has been cancelled',
    };

    const message = statusMessages[status.toLowerCase()] || `Your order status is now ${status}`;

    if (!Expo.isExpoPushToken(pushToken)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid push token'
      });
    }

    const notification = {
      to: pushToken,
      sound: 'default',
      title: 'Order Status Updated',
      body: message,
      data: { orderId, status },
      priority: 'high',
      channelId: 'default',
    };

    const ticketChunk = await expo.sendPushNotificationsAsync([notification]);
    
    console.log('✅ Order notification sent');
    console.log('📋 Ticket details:', JSON.stringify(ticketChunk[0], null, 2));

    res.json({
      success: true,
      ticket: ticketChunk[0]
    });

  } catch (error) {
    console.error('❌ Error sending order notification:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /api/send-support-notification
 * Helper endpoint for support messages
 */
app.post('/api/send-support-notification', async (req, res) => {
  try {
    const { pushToken, ticketId, senderName, messagePreview } = req.body;

    if (!pushToken || !ticketId || !senderName || !messagePreview) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: pushToken, ticketId, senderName, messagePreview'
      });
    }

    if (!Expo.isExpoPushToken(pushToken)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid push token'
      });
    }

    const preview = messagePreview.length > 100 
      ? `${messagePreview.substring(0, 100)}...` 
      : messagePreview;

    const notification = {
      to: pushToken,
      sound: 'default',
      title: 'New Support Message',
      body: `${senderName}: ${preview}`,
      data: { ticketId, type: 'support_message' },
      priority: 'high',
      channelId: 'default',
    };

    const ticketChunk = await expo.sendPushNotificationsAsync([notification]);
    
    console.log('✅ Support notification sent');

    res.json({
      success: true,
      ticket: ticketChunk[0]
    });

  } catch (error) {
    console.error('❌ Error sending support notification:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Push Notification API running on http://localhost:${PORT}`);
  console.log(`📝 Endpoints:`);
  console.log(`   POST /api/send-notification`);
  console.log(`   POST /api/send-batch-notifications`);
  console.log(`   POST /api/send-order-notification`);
  console.log(`   POST /api/send-support-notification`);
  console.log(`   GET  /health`);
});
