import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { NotificationItem } from '../types';
import {
  Bell,
  X,
  CheckCheck,
  Calendar,
  CreditCard,
  MapPin,
  AlertTriangle,
  Info,
  Clock,
} from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    if (!currentUser) return;
    const fetchNotifs = () => {
      setNotifications(storageService.getNotifications(currentUser.id));
    };
    fetchNotifs();
    const unsub = storageService.subscribe(fetchNotifs);
    return unsub;
  }, [currentUser]);

  if (!isOpen) return null;

  const markAllRead = () => {
    if (currentUser) {
      storageService.markAllNotificationsAsRead(currentUser.id);
    }
  };

  const handleNotificationClick = (item: NotificationItem) => {
    storageService.markNotificationAsRead(item.id);
    if (item.link) {
      navigate(item.link);
      onClose();
    }
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'booking':
        return <Calendar className="w-4 h-4 text-emerald-600" />;
      case 'payment':
        return <CreditCard className="w-4 h-4 text-blue-600" />;
      case 'location':
        return <MapPin className="w-4 h-4 text-purple-600" />;
      case 'dispute':
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case 'handover':
        return <CheckCheck className="w-4 h-4 text-teal-600" />;
      default:
        return <Info className="w-4 h-4 text-slate-600" />;
    }
  };

  const formatTimeAgo = (iso: string) => {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-brand-400" />
              <h2 className="text-base font-bold">Notifications</h2>
              <span className="bg-brand-500 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                {notifications.filter((n) => !n.read).length} new
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={markAllRead}
                className="text-xs text-slate-300 hover:text-white flex items-center gap-1 bg-slate-800 px-2.5 py-1 rounded transition"
                title="Mark all as read"
              >
                <CheckCheck className="w-3.5 h-3.5 text-brand-400" /> Mark all read
              </button>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
            {notifications.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Bell className="w-12 h-12 mx-auto mb-3 text-slate-300 stroke-1" />
                <p className="text-sm font-medium">No notifications yet</p>
                <p className="text-xs text-slate-400 mt-1">Updates regarding bookings and handovers will appear here.</p>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleNotificationClick(item)}
                  className={`p-3.5 rounded-xl cursor-pointer transition mb-1 ${
                    !item.read
                      ? 'bg-brand-50/50 border border-brand-100 hover:bg-brand-100/50'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-xl bg-white shadow-sm border border-slate-100 mt-0.5">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{item.title}</h4>
                        <span className="text-[10px] text-slate-400 flex items-center gap-0.5 shrink-0">
                          <Clock className="w-2.5 h-2.5" /> {formatTimeAgo(item.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{item.message}</p>
                      {item.link && (
                        <span className="text-[11px] text-brand-700 font-semibold mt-1 inline-block hover:underline">
                          View details &rarr;
                        </span>
                      )}
                    </div>
                    {!item.read && <div className="w-2 h-2 rounded-full bg-brand-500 shrink-0 mt-2" />}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer note */}
          <div className="p-3 bg-slate-50 border-t border-slate-100 text-center text-[11px] text-slate-500">
            NeighbourRent In-App Dispatch & Notification Centre
          </div>
        </div>
      </div>
    </div>
  );
};
