
import { useState, useEffect } from 'react';
import * as storage from '../utils/storage';

const NOTIFICATIONS_URL = "https://www.sobrino.it/LiSA/notifiche.md";
const STORAGE_KEY = "lisa_last_notification_id";

export const useNotifications = (isOnline, appVersion) => {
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
          const parts = line.split('|');
          if (parts.length < 4) return null;
          
          const id = parseInt(parts[0].trim(), 10);
          const date = parts[1].trim();
          const version = parseInt(parts[2].trim(), 10);
          const content = parts.slice(3).join('|').trim();

          return {
            id,
            date,
            version,
            content
          };
        }).filter(n => n !== null && !isNaN(n.id) && !isNaN(n.version));

        if (notifications.length === 0) return;

        // Ordina per ID decrescente (più recente prima)
        notifications.sort((a, b) => b.id - a.id);

        const latest = notifications[0];
        const lastSeenId = parseInt(storage.getItemSync(STORAGE_KEY) || "0", 10);
        const currentVersionInt = parseInt(appVersion, 10) || 0;

        // Mostra se:
        // 1. ID è maggiore dell'ultimo visto
        // 2. La versione attuale è inferiore a quella indicata nella notifica (soglia di pertinenza)
        if (latest.id > lastSeenId && currentVersionInt < latest.version) {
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
  }, [isOnline, appVersion]);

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
