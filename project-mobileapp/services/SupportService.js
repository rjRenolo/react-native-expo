import { db } from './firebaseConfig';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  updateDoc,
  doc,
  serverTimestamp,
  arrayUnion,
  getDoc
} from 'firebase/firestore';

class SupportService {
  // Create a new support ticket
  async createTicket(userId, userName, userEmail, subject, initialMessage, orderId = null, orderNumber = null) {
    try {
      const ticketData = {
        userId,
        userName,
        userEmail,
        subject,
        status: 'open', // open, in_progress, resolved
        assignedTo: null,
        messages: [
          {
            senderId: userId,
            senderName: userName,
            senderType: 'customer',
            message: initialMessage,
            timestamp: new Date()
          }
        ],
        lastMessageAt: serverTimestamp(),
        unreadByUser: false,
        unreadByAdmin: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      // Add order information if provided
      if (orderId && orderNumber) {
        ticketData.orderId = orderId;
        ticketData.orderNumber = orderNumber;
      }

      const ticketRef = await addDoc(collection(db, 'supportMessages'), ticketData);

      return ticketRef.id;
    } catch (error) {
      console.error('Error creating support ticket:', error);
      throw error;
    }
  }

  // Send a message in an existing ticket
  async sendMessage(ticketId, userId, userName, message) {
    try {
      const ticketRef = doc(db, 'supportMessages', ticketId);
      
      await updateDoc(ticketRef, {
        messages: arrayUnion({
          senderId: userId,
          senderName: userName,
          senderType: 'customer',
          message: message,
          timestamp: new Date()
        }),
        lastMessageAt: serverTimestamp(),
        unreadByAdmin: true,
        unreadByUser: false,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }

  // Mark ticket as read by user
  async markAsReadByUser(ticketId) {
    try {
      const ticketRef = doc(db, 'supportMessages', ticketId);
      await updateDoc(ticketRef, {
        unreadByUser: false
      });
    } catch (error) {
      console.error('Error marking as read:', error);
      throw error;
    }
  }

  // Listen to user's tickets in real-time
  listenToUserTickets(userId, callback) {
    const q = query(
      collection(db, 'supportMessages'),
      where('userId', '==', userId),
      orderBy('lastMessageAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const tickets = [];
      snapshot.forEach((doc) => {
        tickets.push({ id: doc.id, ...doc.data() });
      });
      callback(tickets);
    }, (error) => {
      console.error('Error listening to tickets:', error);
    });
  }

  // Listen to a specific ticket's messages in real-time
  listenToTicket(ticketId, callback) {
    const ticketRef = doc(db, 'supportMessages', ticketId);

    return onSnapshot(ticketRef, (docSnapshot) => {
      if (docSnapshot.exists()) {
        callback({ id: docSnapshot.id, ...docSnapshot.data() });
      } else {
        callback(null);
      }
    }, (error) => {
      console.error('Error listening to ticket:', error);
    });
  }

  // Get ticket by ID (one-time fetch)
  async getTicket(ticketId) {
    try {
      const ticketRef = doc(db, 'supportMessages', ticketId);
      const ticketDoc = await getDoc(ticketRef);
      
      if (ticketDoc.exists()) {
        return { id: ticketDoc.id, ...ticketDoc.data() };
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error getting ticket:', error);
      throw error;
    }
  }
}

export default new SupportService();
