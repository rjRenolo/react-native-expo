# 🔔 Push Notification API

A lightweight Node.js API server that handles push notifications for the e-commerce mobile app.

## Why This API?

The `expo-server-sdk` package requires a Node.js server environment and cannot run directly in the browser (Angular). This API serves as a bridge between your Angular admin dashboard and Expo's push notification service.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd push-notification-api
npm install
```

### 2. Start the Server
```bash
npm start
```

The API will run on **http://localhost:3001**

---

## 📡 API Endpoints

### 1. Send Single Notification
**POST** `/api/send-notification`

Send a push notification to a single device.

**Request Body:**
```json
{
  "pushToken": "ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]",
  "title": "Order Status Updated",
  "body": "Your order has been shipped",
  "data": {
    "orderId": "abc123",
    "type": "order_update"
  }
}
```

**Response:**
```json
{
  "success": true,
  "ticket": {
    "id": "...",
    "status": "ok"
  }
}
```

---

### 2. Send Batch Notifications
**POST** `/api/send-batch-notifications`

Send push notifications to multiple devices at once.

**Request Body:**
```json
{
  "notifications": [
    {
      "pushToken": "ExponentPushToken[...]",
      "title": "Title 1",
      "body": "Message 1",
      "data": {}
    },
    {
      "pushToken": "ExponentPushToken[...]",
      "title": "Title 2",
      "body": "Message 2",
      "data": {}
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "sent": 2,
  "tickets": [...]
}
```

---

### 3. Send Order Notification
**POST** `/api/send-order-notification`

Helper endpoint specifically for order status updates.

**Request Body:**
```json
{
  "pushToken": "ExponentPushToken[...]",
  "orderId": "order123",
  "status": "shipped"
}
```

Automatically generates appropriate message based on status:
- `pending`: "Your order has been received and is being processed"
- `processing`: "Your order is being prepared for shipment"
- `shipped`: "Your order has been shipped and is on its way"
- `delivered`: "Your order has been delivered"
- `cancelled`: "Your order has been cancelled"

---

### 4. Send Support Message Notification
**POST** `/api/send-support-notification`

Helper endpoint for support ticket messages.

**Request Body:**
```json
{
  "pushToken": "ExponentPushToken[...]",
  "ticketId": "ticket123",
  "senderName": "Admin John",
  "messagePreview": "We've received your inquiry and..."
}
```

---

### 5. Health Check
**GET** `/health`

Check if the API server is running.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-23T..."
}
```

---

## 🔧 How It Works

### Architecture Flow

```
Angular Dashboard
    ↓ (HTTP Request)
Push Notification API (Port 3001)
    ↓ (expo-server-sdk)
Expo Push Notification Service
    ↓
User's Mobile Device 📱
```

### In Your Angular Dashboard

The `pushNotifications.ts` utility makes HTTP requests to this API:

```typescript
// Example: Send order notification
await sendOrderUpdateNotification(
  userPushToken,
  orderId,
  'shipped'
);
```

This makes a POST request to `http://localhost:3001/api/send-order-notification`

---

## 🧪 Testing

### Test with cURL

```bash
# Test health check
curl http://localhost:3001/health

# Test sending a notification
curl -X POST http://localhost:3001/api/send-notification \
  -H "Content-Type: application/json" \
  -d '{
    "pushToken": "ExponentPushToken[YOUR_TOKEN_HERE]",
    "title": "Test Notification",
    "body": "This is a test message",
    "data": {}
  }'
```

### Test from Angular

1. Start the API: `npm start` (in push-notification-api folder)
2. Start Angular: `npm start` (in ecommerce-dashboard folder)
3. Update an order status
4. Check your phone for the notification! 📱

---

## 📝 Configuration

### Change Port

Edit `server.js`:
```javascript
const PORT = 3001; // Change to your preferred port
```

### Enable CORS for Different Origins

By default, CORS is enabled for all origins. To restrict:

```javascript
app.use(cors({
  origin: 'http://localhost:4200' // Only allow Angular app
}));
```

---

## 🔒 Production Deployment

For production, you should:

1. **Add Authentication**
   - Protect endpoints with API keys or JWT
   - Validate requests from your Angular dashboard

2. **Use Environment Variables**
   ```javascript
   const PORT = process.env.PORT || 3001;
   ```

3. **Deploy to Cloud**
   - Heroku
   - Vercel
   - AWS Lambda
   - Google Cloud Run

4. **Update API URL in Angular**
   ```typescript
   const PUSH_API_URL = 'https://your-api.herokuapp.com/api';
   ```

5. **Add Rate Limiting**
   ```javascript
   import rateLimit from 'express-rate-limit';
   
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   
   app.use('/api/', limiter);
   ```

---

## 📊 Logs

The API logs all notification sends:

```
✅ Push notification sent: { id: '...', status: 'ok' }
✅ Order notification sent
✅ Support notification sent
✅ Sent 5 notifications
```

And errors:

```
❌ Error sending push notification: Invalid push token
```

---

## 🐛 Troubleshooting

### API won't start
- Check if port 3001 is already in use
- Try: `lsof -ti:3001 | xargs kill -9`

### "Failed to fetch" in Angular
- Make sure API is running: `http://localhost:3001/health`
- Check CORS settings
- Verify API URL in `pushNotifications.ts`

### Notifications not received
- Verify push token is valid (starts with `ExponentPushToken[`)
- Check API logs for errors
- Ensure mobile app is using development build (not Expo Go)
- Test with Expo's push notification tool: https://expo.dev/notifications

---

## 🎓 For School Project

You can demo this by:

1. Start the API server
2. Show the health endpoint in browser
3. Update an order in admin dashboard
4. Show the API console logs
5. Show the notification on your phone

This demonstrates a complete full-stack notification system! 💪

---

## 📚 Resources

- **Expo Push Notifications**: https://docs.expo.dev/push-notifications/overview/
- **Expo Server SDK**: https://github.com/expo/expo-server-sdk-node
- **Express.js**: https://expressjs.com/

---

**Need help?** Check the console logs - they show exactly what's happening! 🔍
