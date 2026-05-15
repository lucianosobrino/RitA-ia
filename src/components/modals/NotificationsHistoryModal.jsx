
import React from 'react';

function NotificationRow({ notification, isRead, onSelect, onDelete }) {
  return (
    <div 
      className={`lisa-list-surface p-4 rounded-2xl border shadow-sm active:scale-[0.98] transition-all relative flex flex-col gap-2 ${isRead ? 'opacity-80' : 'border-blue-500/50 bg-blue-50/50'}`}
    >
      <div className="flex justify-between items-start">
        <div className="flex gap-2 items-center">
          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${isRead ? 'bg-slate-100/20 text-slate-500 border-slate-500/20' : 'bg-blue-100/20 text-blue-600 border-blue-500/20'}`}>
            {isRead ? 'Letta' : 'Nuova'}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">{notification.date}</span>
        </div>
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onDelete(notification.id);
          }}
          className="p-1 hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors rounded"
          title="Elimina notifica"
        >
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      </div>
      
      <div 
        className="cursor-pointer group"
        onClick={() => onSelect(notification)}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 overflow-hidden">
            <div 
              className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug break-words" 
              dangerouslySetInnerHTML={{ __html: notification.content }} 
            />
            <div className="text-[10px] text-slate-400 uppercase font-bold mt-1">Versione: {notification.version}</div>
          </div>
          <div className="text-blue-500 text-lg group-hover:translate-x-1 transition-transform">›</div>
        </div>
      </div>
    </div>
  );
}

const NotificationsHistoryModal = ({
  show,
  onClose,
  notifications,
  lastSeenId,
  onSelectNotification,
  onDeleteNotification,
  renderModalCloseButton
}) => {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal-base,3000000)] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4"
      style={{
        paddingTop: "calc(var(--lisa-safe-top, 0px) + 0.25rem)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <div
        className="relative lisa-surface w-full max-w-md rounded-3xl shadow-2xl flex flex-col overflow-hidden"
        style={{ maxHeight: "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - 0.5rem)" }}
      >
        <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-500/10">
          <h2 className="flex-1 justify-center text-center text-lg font-bold text-inherit flex items-center gap-2">
            <span>🔔</span> NOVITÀ E NOTIFICHE
          </h2>
          {renderModalCloseButton(onClose, "Chiudi notifiche")}
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-slate-500/5">
          {notifications.length === 0 ? (
            <div className="py-20 text-center">
              <span className="text-4xl opacity-20">📭</span>
              <p className="text-slate-400 text-sm mt-2">Nessuna notifica presente.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <NotificationRow
                  key={n.id}
                  notification={n}
                  isRead={n.id <= lastSeenId}
                  onSelect={onSelectNotification}
                  onDelete={onDeleteNotification}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsHistoryModal;
