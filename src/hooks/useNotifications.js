
import { useState, useEffect, useCallback } from 'react';
import * as storage from '../utils/storage';

const NOTIFICATIONS_URL = "https://www.sobrino.it/LiSA/notifiche.md";
const STORAGE_KEY = "lisa_last_notification_id";

export const useNotifications = (isOnline, appVersion) => {
  const [allNotifications, setAllNotifications] = useState([]);
  const [notification, setNotification] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  const [lastSeenId, setLastSeenId] = useState(0);

  const checkNotifications = useCallback(async () => {
    if (!isOnline) return;
    try {
      const response = await fetch(`${NOTIFICATIONS_URL}?t=${Date.now()}`);
      if (!response.ok) return;
      
      const text = await response.text();
      console.log("Notifications fetched text:", text);
      const lines = text.split('\n').filter(line => line.trim() && line.includes('|'));
      console.log("Parsed lines:", lines);
      
      if (lines.length === 0) return;

      const currentVersionInt = parseInt(appVersion, 10) || 0;
      console.log("Current version int:", currentVersionInt);

      const notifications = lines.map(line => {
        const parts = line.split('|');
        if (parts.length < 4) return null;
        
        const id = parseInt(parts[0].trim(), 10);
        const date = parts[1].trim();
        const version = parseInt(parts[2].trim(), 10);
        const content = parts.slice(3).join('|').trim();

        const notif = {
          id,
          date,
          version,
          content,
          isPertinent: currentVersionInt < version
        };
        console.log("Mapped notification:", notif);
        return notif;
      }).filter(n => n !== null && !isNaN(n.id) && !isNaN(n.version));

      console.log("Final notifications array:", notifications);

      if (notifications.length === 0) {
        setAllNotifications([]);
        return;
      }

      // Ordina per ID decrescente
      notifications.sort((a, b) => b.id - a.id);
      setAllNotifications(notifications);

      const storedId = parseInt(storage.getItemSync(STORAGE_KEY) || "0", 10);
      setLastSeenId(storedId);

      // Filtriamo solo quelle pertinenti per l'auto-popup
      const pertinentNotifications = notifications.filter(n => n.isPertinent);
      
      if (pertinentNotifications.length > 0) {
        const latest = pertinentNotifications[0];
        // Se l'ID più recente pertinente è maggiore di quello salvato, mostriamo il popup
        if (latest.id > storedId) {
          setNotification(latest);
          setShowNotification(true);
        }
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  }, [isOnline, appVersion]);

  useEffect(() => {
    const timer = setTimeout(checkNotifications, 3000);
    return () => clearTimeout(timer);
  }, [checkNotifications]);

  const dismissNotification = async () => {
    if (notification) {
      const storedId = parseInt(storage.getItemSync(STORAGE_KEY) || "0", 10);
      if (notification.id > storedId) {
        await storage.setItem(STORAGE_KEY, notification.id.toString());
        setLastSeenId(notification.id);
      }
    }
    setShowNotification(false);
  };

  const showSpecificNotification = (notif) => {
    setNotification(notif);
    setShowNotification(true);
  };

  return {
    allNotifications,
    notification,
    showNotification,
    setShowNotification,
    dismissNotification,
    showSpecificNotification,
    lastSeenId,
    refreshNotifications: checkNotifications
  };
};
