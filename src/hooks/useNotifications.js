
import { useState, useEffect, useCallback } from 'react';
import * as storage from '../utils/storage';
import { CapacitorHttp } from '@capacitor/core';

const NOTIFICATIONS_URL = "https://www.sobrino.it/LiSA/notifiche.md";
const STORAGE_KEY_LAST_ID = "lisa_last_notification_id";
const STORAGE_KEY_FIRST_VERSION = "lisa_first_installed_version";
const STORAGE_KEY_DELETED_IDS = "lisa_deleted_notification_ids";

export const useNotifications = (isOnline, appVersion) => {
  const [allNotifications, setAllNotifications] = useState([]);
  const [notification, setNotification] = useState(null);
  const [showNotification, setShowNotification] = useState(false);
  const [lastSeenId, setLastSeenId] = useState(0);
  const [firstVersion, setFirstVersion] = useState(null);
  const [deletedIds, setDeletedIds] = useState([]);

  // Inizializza parametri persistenti
  useEffect(() => {
    const initStorage = async () => {
      // Prima versione installata
      let fv = storage.getItemSync(STORAGE_KEY_FIRST_VERSION);
      if (!fv && appVersion) {
        fv = appVersion;
        await storage.setItem(STORAGE_KEY_FIRST_VERSION, fv);
      }
      setFirstVersion(parseInt(fv, 10) || 0);

      // ID eliminati
      const del = storage.getItemSync(STORAGE_KEY_DELETED_IDS);
      if (del) {
        try {
          setDeletedIds(JSON.parse(del));
        } catch (e) {
          setDeletedIds([]);
        }
      }

      // Ultimo ID visto
      const last = storage.getItemSync(STORAGE_KEY_LAST_ID);
      setLastSeenId(parseInt(last || "0", 10));
    };
    initStorage();
  }, [appVersion]);

  const checkNotifications = useCallback(async () => {
    if (!isOnline || !firstVersion) return;
    try {
      const url = `${NOTIFICATIONS_URL}?t=${Date.now()}`;
      let text = "";

      try {
        if (CapacitorHttp) {
          const options = { url };
          const response = await CapacitorHttp.get(options);
          if (response.status === 200) {
            text = response.data;
          }
        }
      } catch (e) {}

      if (!text) {
        const response = await fetch(url);
        if (!response.ok) return;
        text = await response.text();
      }

      if (!text || typeof text !== 'string') return;
      
      const lines = text.split('\n').filter(line => line.trim() && line.includes('|'));
      
      if (lines.length === 0) return;

      const currentVersionInt = parseInt(appVersion, 10) || 0;

      const notifications = lines.map(line => {
        const parts = line.split('|');
        if (parts.length < 4) return null;
        
        const id = parseInt(parts[0].trim(), 10);
        const date = parts[1].trim();
        const version = parseInt(parts[2].trim(), 10);
        const content = parts.slice(3).join('|').trim();

        // Una notifica è valida se:
        // 1. Non è stata eliminata manualmente
        // 2. (La sua versione è >= alla prima versione installata) OPPURE (è la versione speciale 99999999)
        const isFromFuture = version >= firstVersion || version === 99999999;
        const isDeleted = deletedIds.includes(id);

        if (isDeleted || !isFromFuture) return null;

        return {
          id,
          date,
          version,
          content,
          isPertinent: currentVersionInt < version
        };
      }).filter(n => n !== null && !isNaN(n.id) && !isNaN(n.version));

      if (notifications.length === 0) {
        setAllNotifications([]);
        return;
      }

      notifications.sort((a, b) => b.id - a.id);
      setAllNotifications(notifications);

      const storedId = parseInt(storage.getItemSync(STORAGE_KEY_LAST_ID) || "0", 10);
      
      const pertinentNotifications = notifications.filter(n => n.isPertinent);
      if (pertinentNotifications.length > 0) {
        const latest = pertinentNotifications[0];
        if (latest.id > storedId) {
          setNotification(latest);
          setShowNotification(true);
        }
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  }, [isOnline, appVersion, firstVersion, deletedIds]);

  useEffect(() => {
    const timer = setTimeout(checkNotifications, 3000);
    return () => clearTimeout(timer);
  }, [checkNotifications]);

  const dismissNotification = async () => {
    if (notification) {
      const storedId = parseInt(storage.getItemSync(STORAGE_KEY_LAST_ID) || "0", 10);
      if (notification.id > storedId) {
        await storage.setItem(STORAGE_KEY_LAST_ID, notification.id.toString());
        setLastSeenId(notification.id);
      }
    }
    setShowNotification(false);
  };

  const deleteNotification = async (id) => {
    const newDeleted = [...deletedIds, id];
    setDeletedIds(newDeleted);
    await storage.setItem(STORAGE_KEY_DELETED_IDS, JSON.stringify(newDeleted));
    setAllNotifications(prev => prev.filter(n => n.id !== id));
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
    deleteNotification,
    showSpecificNotification,
    lastSeenId,
    refreshNotifications: checkNotifications
  };
};
