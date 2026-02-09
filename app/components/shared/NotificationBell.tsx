'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Bell, UserPlus, FileText, Settings, Info, CheckCheck, Mail, ShieldAlert } from 'lucide-react';
import { useNotifications } from '@/app/hooks/useNotifications';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const iconMap: Record<string, any> = {
    legacy_request: UserPlus,
    financial_advisor_request: UserPlus,
    ticket_resolved: FileText,
    admin_action: Settings,
    mass_mail_sent: Mail,
    security_alert: ShieldAlert,
    default: Info
};

const colorMap: Record<string, string> = {
    legacy_request: 'bg-blue-500',
    financial_advisor_request: 'bg-purple-500',
    ticket_resolved: 'bg-green-500',
    admin_action: 'bg-red-500',
    mass_mail_sent: 'bg-orange-500',
    security_alert: 'bg-yellow-500',
    default: 'bg-gray-500'
};

const NotificationBell = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-[#425586] hover:text-[#4A90E2] transition-all duration-300 focus:outline-none group bg-[#425586]/5 hover:bg-[#425586]/10 rounded-xl border border-[#425586]/10"
            >
                <Bell className="w-5 h-5 transition-transform group-hover:rotate-12" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-lg border-2 border-white">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10, transformOrigin: 'top right' }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ type: "spring", damping: 20, stiffness: 300 }}
                        className="absolute right-0 mt-4 w-80 sm:w-[400px] rounded-2xl bg-white border border-[#425586]/10 shadow-[0_20px_50px_rgba(66,85,134,0.15)] z-[100] overflow-hidden backdrop-blur-xl"
                    >
                        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-white to-[#F8FAFC]">
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-semibold text-[#425586]">Notifications</h3>
                                {unreadCount > 0 && (
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#4A90E2]/10 text-[#4A90E2] font-semibold uppercase tracking-wider">
                                        {unreadCount} New
                                    </span>
                                )}
                            </div>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    className="text-[10px] font-bold text-[#425586] hover:text-[#4A90E2] transition-colors flex items-center gap-1.5 uppercase tracking-wider"
                                >
                                    <CheckCheck className="w-3.5 h-3.5" />
                                    Mark all as read
                                </button>
                            )}
                        </div>

                        <div className="max-h-[450px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 hover:scrollbar-thumb-[#4A90E2]/50">
                            {notifications.length > 0 ? (
                                notifications.map((notification) => {
                                    const Icon = iconMap[notification.type] || iconMap.default;
                                    const color = colorMap[notification.type] || colorMap.default;

                                    return (
                                        <motion.div
                                            layout
                                            key={notification._id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className={`relative p-4 flex gap-4 transition-all duration-300 border-b border-gray-50 group ${!notification.isRead ? 'bg-[#4A90E2]/5' : 'hover:bg-gray-50'}`}
                                            onClick={() => !notification.isRead && markAsRead(notification._id)}
                                        >
                                            <div className={`mt-1 flex-shrink-0 w-10 h-10 rounded-xl ${color} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-300`}>
                                                <Icon className="w-5 h-5" />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-start mb-0.5">
                                                    <p className={`text-sm font-semibold leading-tight ${!notification.isRead ? 'text-[#425586]' : 'text-gray-500'}`}>
                                                        {notification.title}
                                                    </p>
                                                    <span className="text-[10px] text-gray-400 whitespace-nowrap ml-2 font-medium">
                                                        {dayjs(notification.createdAt).fromNow()}
                                                    </span>
                                                </div>
                                                <p className={`text-xs leading-relaxed ${!notification.isRead ? 'text-gray-700' : 'text-gray-400'} line-clamp-2`}>
                                                    {notification.message}
                                                </p>

                                                {!notification.isRead && (
                                                    <div className="absolute left-0 top-3 bottom-3 w-1 bg-[#4A90E2] rounded-r-full shadow-[0_0_10px_rgba(74,144,226,0.5)]" />
                                                )}
                                            </div>
                                        </motion.div>
                                    );
                                })
                            ) : (
                                <div className="p-12 text-center text-gray-500">
                                    <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-gray-100 shadow-inner">
                                        <Bell className="w-10 h-10 text-gray-200" />
                                    </div>
                                    <p className="text-[#425586] font-semibold text-base mb-1">You&apos;re all caught up!</p>
                                    <p className="text-xs text-gray-400 px-10">We&apos;ll notify you when something important happens.</p>
                                </div>
                            )}
                        </div>

                        <div className="p-3 bg-gray-50/50 border-t border-gray-100 text-center">
                            <button className="text-[11px] font-bold text-[#425586]/60 hover:text-[#4A90E2] transition-all duration-300 uppercase tracking-widest">
                                Older Notifications
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default NotificationBell;
