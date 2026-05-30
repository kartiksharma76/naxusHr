import { useEffect, useState, useCallback } from 'react';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

interface NotificationMessage {
  id: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export const useWebSocket = () => {
  const [client, setClient] = useState<Client | null>(null);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return;
    
    let user;
    try {
      user = JSON.parse(userStr);
    } catch (e) {
      return;
    }

    const stompClient = new Client({
      // We use SockJS, so we set webSocketFactory instead of brokerURL
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('Connected to WebSocket!');
        
        // Subscribe to global notifications (for HR/Admins)
        stompClient.subscribe('/topic/notifications', (message: IMessage) => {
          handleIncomingMessage(message.body);
        });

        // Subscribe to user-specific notifications
        if (user.id) {
          stompClient.subscribe(`/queue/user/${user.id}`, (message: IMessage) => {
            handleIncomingMessage(message.body);
          });
        }
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
        console.error('Additional details: ' + frame.body);
      },
    });

    stompClient.activate();
    setClient(stompClient);

    return () => {
      stompClient.deactivate();
    };
  }, []);

  const handleIncomingMessage = useCallback((body: string) => {
    const newNotif: NotificationMessage = {
      id: Math.random().toString(36).substring(7),
      message: body,
      timestamp: new Date().toISOString(),
      read: false
    };
    
    setNotifications(prev => [newNotif, ...prev]);
    
    // Dispatch a custom event for global toast if needed
    window.dispatchEvent(new CustomEvent('new-notification', { detail: newNotif }));
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return { notifications, markAsRead, markAllAsRead, isConnected: client?.connected || false };
};
