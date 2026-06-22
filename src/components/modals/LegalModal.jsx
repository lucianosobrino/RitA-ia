import React from "react";

const LegalModal = ({
  show,
  onClose,
  renderModalCloseButton,
}) => {
  if (!show) return null;

  const docs = [
    { id: 'privacy', title: 'Norme sulla Privacy', url: 'https://lucianosobrino.github.io/Rita-ia/docs/google-play/privacy_policy.html', icon: '🔒' },
    { id: 'safety', title: 'Sicurezza dei Dati', url: 'https://lucianosobrino.github.io/Rita-ia/docs/google-play/data_safety.html', icon: '🛡️' },
    { id: 'ads', title: 'ID Pubblicità', url: 'https://lucianosobrino.github.io/Rita-ia/docs/google-play/advertising_id.html', icon: '🚫' },
    { id: 'health', title: 'Norme sulla Salute', url: 'https://lucianosobrino.github.io/Rita-ia/docs/google-play/health_policy.html', icon: '🏥' },
  ];

  const handleOpenDoc = (url) => {
    window.open(url, "_blank");
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative rita-surface bg-white border border-slate-200 rounded-[2.5rem] w-full max-w-md p-5 sm:p-6 shadow-2xl flex flex-col"
        style={{
          maxHeight: "calc(var(--rita-vh, 100vh) - var(--rita-safe-top, 0px) - 2rem)",
        }}
      >
        {typeof renderModalCloseButton === "function" &&
          renderModalCloseButton(onClose, "Chiudi")}

        <div className="flex items-center justify-between mb-6">
          <h3 className="flex-1 text-left ml-4 text-lg font-black text-slate-800 uppercase italic">
            Legal & Privacy
          </h3>
        </div>

        <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar">
          <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest px-4 mb-2 opacity-60">
            Documentazione Ufficiale
          </p>
          
          {docs.map((doc) => (
            <button
              key={doc.id}
              onClick={() => handleOpenDoc(doc.url)}
              className="w-full flex items-center gap-4 p-4 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-3xl transition-all active:scale-[0.98] group"
            >
              <span className="text-2xl group-hover:scale-110 transition-transform">{doc.icon}</span>
              <div className="flex-1 text-left">
                <span className="block text-sm font-black text-slate-700 uppercase italic leading-tight">
                  {doc.title}
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                  Apri nel browser
                </span>
              </div>
              <svg className="w-5 h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}

          <div className="mt-6 p-4 bg-blue-50/50 rounded-3xl border border-blue-100/50">
            <p className="text-[10px] text-blue-600/70 font-medium leading-relaxed italic text-center">
              Questi documenti descrivono il nostro impegno per la tua privacy e la sicurezza dei tuoi dati locali.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalModal;
