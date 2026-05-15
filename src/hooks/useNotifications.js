
import { useState, useEffect } from 'react';
import * as storage from '../utils/storage';

const NOTIFICATIONS_URL = "https://www.sobrino.it/LiSA/notifiche.md";
const STORAGE_KEY = "lisa_last_notification_id";

export const useNotifications = (isOnline) => {
  const [notification, setNotification] = useState(null);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    if (!isOnline) return;

    const checkNotifications = async () => {
      try {
        const response = await fetch(`${NOTIFICATIONS_URL}?t=${Date.now()}`);
        if (!response.ok) return;
        
        const text = await response.text();
        const lines = text.split('\n').filter(line => line.trim() && line.includes('|'));
        
        if (lines.length === 0) return;

        const notifications = lines.map(line => {
          const [id, date, ...contentParts] = line.split('|');
          return {
            id: parseInt(id.trim(), 10),
            date: date.trim(),
            content: contentParts.join('|').trim()
          };
        }).filter(n => !isNaN(n.id));

        if (notifications.length === 0) return;

        // Ordina per ID decrescente (più recente prima)
        notifications.sort((a, b) => b.id - a.id);

        const latest = notifications[0];
        const lastSeenId = parseInt(storage.getItemSync(STORAGE_KEY) || "0", 10);

        if (latest.id > lastSeenId) {
          setNotification(latest);
          setShowNotification(true);
        }
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    // Attendi un po' prima di controllare per non appesantire il boot
    const timer = setTimeout(checkNotifications, 3000);
    return () => clearTimeout(timer);
  }, [isOnline]);

  const dismissNotification = async () => {
    if (notification) {
      await storage.setItem(STORAGE_KEY, notification.id.toString());
    }
    setShowNotification(false);
  };

  return {
    notification,
    showNotification,
    setShowNotification,
    dismissNotification
  };
};
