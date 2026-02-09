import { useEffect, useState, useCallback, useRef } from 'react';
import AppService from '../services/AppServices';
import { useAppSelector } from '../store/hooks';
import { getUserId } from '../store/reducers/life.selector';
import { toast } from 'sonner';

type Socket = import('socket.io-client').Socket;

export const useNotifications = () => {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [socket, setSocket] = useState<Socket | null>(null);
    const userId = useAppSelector(getUserId);
    const initialized = useRef(false);

    const fetchNotifications = useCallback(async () => {
        try {
            const response = await AppService.getNotifications({ limit: 20 });
            if (response.data.success) {
                setNotifications(response.data.data.notifications);
                setUnreadCount(response.data.data.unreadCount);
            }
        } catch (error) {
            console.error('[useNotifications] Failed to fetch notifications:', error);
        }
    }, []);

    useEffect(() => {
        if (userId && !initialized.current) {
            initialized.current = true;
            fetchNotifications();

            const socketUrl = process.env.NEXT_PUBLIC_BASE_URL || window.location.origin;

            import('socket.io-client').then(({ io }) => {
                const newSocket = io(socketUrl, {
                    withCredentials: true,
                    transports: ['websocket', 'polling']
                });

                newSocket.on('connect', () => {
                    newSocket.emit('join', userId);
                });

                newSocket.on('notification', (notification) => {
                    setNotifications(prev => [notification, ...prev]);
                    setUnreadCount(prev => prev + 1);
                    toast.info(notification.title, {
                        description: notification.message,
                        duration: 5000,
                    });
                });

                setSocket(newSocket);
            });

            return () => {
                if (socket) {
                    socket.disconnect();
                }
                initialized.current = false;
            };
        }
    }, [userId, fetchNotifications]);

    const markAsRead = async (id: string) => {
        try {
            const response = await AppService.markNotificationAsRead(id);
            if (response.data.success) {
                setUnreadCount(prev => Math.max(0, prev - 1));
                setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            }
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            const response = await AppService.markAllNotificationsAsRead();
            if (response.data.success) {
                setUnreadCount(0);
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            }
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    return { notifications, unreadCount, markAsRead, markAllAsRead, refresh: fetchNotifications, socket };
};
