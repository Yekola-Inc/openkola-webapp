"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Button } from "@/shared/components/ui/button";
import { Icons } from "@/shared/components/icons";
import { Chip } from "@heroui/chip";
import { Divider } from "@heroui/divider";
import { useTranslations } from "@/contexts/i18n-context";

// ========================================
// TYPES
// ========================================

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
  course?: {
    title: string;
    coverImage?: string;
  };
}

// ========================================
// COMPOSANT PRINCIPAL
// ========================================

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [newNotificationIds, setNewNotificationIds] = useState<Set<string>>(new Set());
  const dropdownRef = useRef<HTMLDivElement>(null);
  const t = useTranslations();

  useEffect(() => {
    loadNotifications();
    
    // Configuration des Server-Sent Events pour les notifications en temps réel
    const connectToNotificationStream = () => {
      const eventSource = new EventSource('/api/v1/notifications/stream', {
        withCredentials: true
      });

      eventSource.onopen = () => {
        console.log('📡 Connexion aux notifications en temps réel établie');
        setIsConnected(true);
      };

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'notification') {
            // Nouvelle notification reçue
            setNotifications(prev => [data.notification, ...prev.slice(0, 9)]);
            setUnreadCount(prev => prev + 1);
            
            // Mark comme nouvelle notification pour l'animation
            setNewNotificationIds(prev => {
              const newSet = new Set(prev);
              newSet.add(data.notification.id);
              return newSet;
            });
            
            // Animation de pulse pour le badge
            const bellButton = document.querySelector('[aria-label="Notifications"]');
            if (bellButton) {
              bellButton.classList.add('animate-pulse');
              setTimeout(() => {
                bellButton.classList.remove('animate-pulse');
              }, 3000);
            }
            
            // Notification native du navigateur si autorisée
            if (Notification.permission === 'granted') {
              new Notification(data.notification.title, {
                body: data.notification.message,
                icon: '/icon-192x192.png',
                badge: '/icon-192x192.png',
                tag: data.notification.id,
                requireInteraction: false
              });
            }
          } else if (data.type === 'unread_count') {
            // Mise à jour du compteur non lu
            setUnreadCount(data.count);
          }
        } catch (error) {
          console.error('Erreur parsing notification SSE:', error);
        }
      };

      eventSource.onerror = () => {
        console.log('❌ Erreur connexion SSE, reconnexion...');
        setIsConnected(false);
        eventSource.close();
        // Reconnexion après 5 secondes
        setTimeout(connectToNotificationStream, 5000);
      };

      return eventSource;
    };

    // Demander la permission pour les notifications natives
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    // Démarrer la connexion SSE
    const eventSource = connectToNotificationStream();

    // Fallback: polling toutes les 2 minutes en cas d'échec SSE
    const fallbackInterval = setInterval(() => {
      if (eventSource.readyState === EventSource.CLOSED) {
        loadNotifications();
      }
    }, 120000);
    
    return () => {
      eventSource.close();
      clearInterval(fallbackInterval);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const response = await fetch("/api/v1/notifications?limit=10", {
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error("Erreur chargement notifications:", error);
    }
  };

  const markAsRead = async (notificationIds: string[]) => {
    try {
      const response = await fetch("/api/v1/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ notificationIds }),
        credentials: "include"
      });

      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.unreadCount);
        setNotifications(prev => 
          prev.map(notif => 
            notificationIds.includes(notif.id) 
              ? { ...notif, isRead: true }
              : notif
          )
        );
      }
    } catch (error) {
      console.error("Erreur marquage notification:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/v1/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ markAll: true }),
        credentials: "include"
      });

      if (response.ok) {
        setUnreadCount(0);
        setNotifications(prev => 
          prev.map(notif => ({ ...notif, isRead: true }))
        );
      }
    } catch (error) {
      console.error("Erreur marquage toutes notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead([notification.id]);
    }
    
    // Retirer l'animation de nouvelle notification
    setNewNotificationIds(prev => {
      const newSet = new Set(prev);
      newSet.delete(notification.id);
      return newSet;
    });
    
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
    
    setIsOpen(false);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "COURSE_UPDATE":
        return <Icons.bookOpen className="w-4 h-4 text-blue-600" />;
      case "NEW_LESSON":
        return <Icons.play className="w-4 h-4 text-green-600" />;
      case "ACHIEVEMENT":
        return <Icons.trophy className="w-4 h-4 text-yellow-600" />;
      case "CERTIFICATE":
        return <Icons.award className="w-4 h-4 text-ai" />;
      case "REMINDER":
        return <Icons.notification className="w-4 h-4 text-orange-600" />;
      case "COURSE_COMPLETED":
        return <Icons.checkCircle className="w-4 h-4 text-green-600" />;
      case "QUIZ_FAILED":
        return <Icons.error className="w-4 h-4 text-red-600" />;
      case "ENROLLMENT_CONFIRMED":
        return <Icons.user className="w-4 h-4 text-purple-600" />;
      default:
        return <Icons.info className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const notificationDate = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - notificationDate.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return "À l'instant";
    if (diffInMinutes < 60) return `${diffInMinutes}min`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}j`;
    
    return notificationDate.toLocaleDateString("fr-FR");
  };

  return (
    <div ref={dropdownRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
        aria-label={t('navigation.notifications')}
      >
        <div className="relative">
          <Icons.notification className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors" />
          
          {/* Indicateur de connexion temps réel */}
          <div className={`absolute -top-0.5 -left-0.5 w-2 h-2 rounded-full transition-all duration-300 ${
            isConnected 
              ? 'bg-green-500 animate-pulse' 
              : 'bg-gray-400'
          }`} />
        </div>
        
        {unreadCount > 0 && (
          <div className={`absolute -top-1 -right-1 bg-red-500 text-white text-xs font-medium min-w-5 h-5 rounded-full flex items-center justify-center border-2 border-white dark:border-black transition-all duration-300 ${
            newNotificationIds.size > 0 ? 'animate-bounce' : ''
          }`}>
            {unreadCount > 99 ? "99+" : unreadCount}
          </div>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 max-h-96 z-50 bg-white/95 dark:bg-black/95 border border-gray-200/50 dark:border-gray-800/50 rounded-2xl shadow-xl backdrop-blur-xl animate-in slide-in-from-top-2 duration-200">
          <div className="p-4 border-b border-gray-200/50 dark:border-gray-700/50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="text-lg font-medium text-black dark:text-white">
{t('navigation.notifications')}
                </h3>
                {/* Indicateur de statut de connexion */}
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                  isConnected 
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                    : 'bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    isConnected ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                  <span>{isConnected ? t('navigation.online') : t('navigation.offline')}</span>
                </div>
              </div>
              
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  disabled={isLoading}
                  className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors disabled:opacity-50 px-3 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                >
{isLoading ? t('navigation.loading') : t('navigation.markAllAsRead')}
                </button>
              )}
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 text-center">
                <Icons.notification className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400">
{t('navigation.noNotifications')}
                </p>
              </div>
            ) : (
              <div className="space-y-0">
                {notifications.map((notification, index) => (
                  <div 
                    key={notification.id}
                    className={`${
                      newNotificationIds.has(notification.id) 
                        ? 'animate-in slide-in-from-right-3 duration-500' 
                        : ''
                    }`}
                  >
                    <button
                      onClick={() => handleNotificationClick(notification)}
                      className={`w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-900 transition-all duration-200 border-b border-gray-100/50 dark:border-gray-800/50 last:border-b-0 group relative ${
                        !notification.isRead ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''
                      } ${
                        newNotificationIds.has(notification.id) ? 'ring-2 ring-blue-500/20' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1 flex-shrink-0">
                          {getNotificationIcon(notification.type)}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className={`text-sm font-ai-body font-medium ${
                              !notification.isRead 
                                ? 'text-black dark:text-white' 
                                : 'text-gray-800 dark:text-gray-300'
                            }`}>
                              {notification.title}
                            </h4>
                            <span className="text-xs text-gray-500 flex-shrink-0">
                              {formatTimeAgo(notification.createdAt)}
                            </span>
                          </div>
                          
                          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          
                          {notification.course && (
                            <div className="flex items-center gap-2 mt-2">
                              <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded flex-shrink-0">
                                {notification.course.coverImage ? (
                                  <img 
                                    src={notification.course.coverImage}
                                    alt=""
                                    className="w-full h-full object-cover rounded"
                                  />
                                ) : (
                                  <Icons.bookOpen className="w-3 h-3 text-gray-400 m-0.5" />
                                )}
                              </div>
                              <span className="text-xs text-gray-500 truncate">
                                {notification.course.title}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {!notification.isRead && (
                          <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0 animate-pulse" />
                        )}
                        
                        {/* Indicateur de nouvelle notification */}
                        {newNotificationIds.has(notification.id) && (
                          <div className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        )}
                      </div>
                    </button>
                    
                    {index < notifications.length - 1 && (
                      <Divider className="mx-4" />
                    )}
                  </div>
                ))}
              </div>
            )}

            {notifications.length > 0 && (
              <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => {
                    window.location.href = "/notifications";
                    setIsOpen(false);
                  }}
                  className="w-full px-3 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg transition-colors"
                >
{t('navigation.allNotifications')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}