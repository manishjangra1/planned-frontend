import { useEffect, useState, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import AppService from '../services/AppServices';
import { useAppSelector } from '../store/hooks';
import { getUserInfoData } from '../store/reducers/life.selector';
import { toast } from 'sonner';

export const useNotifications = () => {
    const [notifications, setNotifications] = useState<any[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [socket, setSocket] = useState<Socket | null>(null);
    const userData = useAppSelector(getUserInfoData) as any;
    const initialized = useRef(false);

    const fetchNotifications = useCallback(async () => {
        try {
            console.log('[useNotifications] Fetching notifications...');
            const response = await AppService.getNotifications({ limit: 20 });
            console.log('[useNotifications] Fetch response:', response.data);
            if (response.data.success) {
                setNotifications(response.data.data.notifications);
                setUnreadCount(response.data.data.unreadCount);
            }
        } catch (error) {
            console.error('[useNotifications] Failed to fetch notifications:', error);
        }
    }, []);

    useEffect(() => {
        if (userData?.id && !initialized.current) {
            initialized.current = true;
            fetchNotifications();

            const socketUrl = process.env.NEXT_PUBLIC_BASE_URL || window.location.origin;
            const newSocket = io(socketUrl, {
                withCredentials: true,
                transports: ['websocket', 'polling']
            });

            newSocket.on('connect', () => {
                console.log('Socket connected');
                newSocket.emit('join', userData.id);
            });

            newSocket.on('notification', (notification) => {
                console.log('[useNotifications] Real-time notification received:', notification);
                setNotifications(prev => [notification, ...prev]);
                setUnreadCount(prev => prev + 1);
                toast.info(notification.title, {
                    description: notification.message,
                    duration: 5000,
                });
            });

            setSocket(newSocket);

            return () => {
                if (newSocket) {
                    newSocket.disconnect();
                }
                initialized.current = false;
            };
        }
    }, [userData?.id, fetchNotifications]);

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
