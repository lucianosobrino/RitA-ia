
import { useState, useEffect, useCallback } from 'react';
import * as storage from '../utils/storage';
import { CapacitorHttp } from '@capacitor/core';

const NOTIFICATIONS_URL = "https://www.sobrino.it/RitA/notifiche.md";
const STORAGE_KEY_LAST_ID = "rita_last_notification_id";
const STORAGE_KEY_FIRST_VERSION = "rita_first_installed_version";
const STORAGE_KEY_DELETED_IDS = "rita_deleted_notification_ids";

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
    // Disabilitato fetch esterno (CORS / No-internet policy)
    setAllNotifications([]);
  }, []);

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

  const markAllAsRead = async () => {
    if (allNotifications.length > 0) {
      const latestId = allNotifications[0].id;
      const storedId = parseInt(storage.getItemSync(STORAGE_KEY_LAST_ID) || "0", 10);
      if (latestId > storedId) {
        await storage.setItem(STORAGE_KEY_LAST_ID, latestId.toString());
        setLastSeenId(latestId);
      }
    }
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
    markAllAsRead,
    refreshNotifications: checkNotifications
  };
};
