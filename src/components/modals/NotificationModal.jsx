
import React from 'react';

const NotificationModal = ({
  show,
  setShow,
  notification,
  onDismiss,
  renderModalHelpButton,
  renderModalCloseButton
}) => {
  if (!show || !notification) return null;

  const handleClose = () => {
    if (onDismiss) {
      onDismiss();
    } else {
      setShow(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal-base,3000000)] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
      onClick={handleClose}
    >
      <div
        className="relative lisa-notification-modal lisa-surface rounded-[2rem] w-full max-w-lg shadow-2xl flex flex-col max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lisa-notification-header flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100/10">
          {renderModalHelpButton && renderModalHelpButton("notifications", "Aiuto: Notifiche")}
          <h2 className="flex-1 text-center text-base font-black uppercase italic tracking-tight text-inherit">Notifica</h2>
          {renderModalCloseButton && renderModalCloseButton(handleClose, "Chiudi notifica")}
          {!renderModalCloseButton && (
             <button 
              onClick={handleClose}
              className="p-2 hover:bg-slate-100/10 rounded-full transition-colors"
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
               </svg>
             </button>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto px-6 py-6 text-inherit leading-relaxed">
          <div className="text-xs opacity-50 mb-4 font-mono uppercase tracking-widest">
            {notification.date}
          </div>
          <div 
            className="lisa-notification-content text-sm prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: notification.content }}
          />
        </div>

        <div className="px-6 py-4 border-t border-slate-100/10 flex justify-end">
          <button
            onClick={handleClose}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-full transition-colors shadow-lg shadow-blue-900/20"
          >
            Ho capito
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
