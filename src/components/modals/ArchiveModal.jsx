
import React from 'react';
import ReactDOM from 'react-dom';

function ArchiveItemRow({ item, expanded, onToggle, onShare, onEditTitle, onDeleteRequest }) {
  const socialLinks = Array.isArray(item.social_links) && item.social_links.length > 0
    ? item.social_links
    : Array.isArray(item.links) && item.links.length > 0
      ? item.links
      : [];

  return (
    <div className="lisa-list-surface p-4 rounded-2xl border shadow-sm active:scale-[0.98] transition-all relative">
      <div className="flex justify-between items-start mb-2">
        <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-amber-100/20 text-amber-600 rounded-full border border-amber-500/20">
          {item.tipo === 'ricetta' ? 'Ricetta' : item.tipo === 'appunto' ? 'Appunto' : (item.testo && item.testo.includes('Ingredienti') ? 'Ricetta' : 'Appunto')}
        </span>
        <span className="text-[10px] text-slate-400 font-mono">{item.data}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="lisa-list-title text-sm font-semibold truncate max-w-[60%]" title={item.titolo}>{item.titolo}</span>
        <div className="flex gap-1">
          <button
            className="ml-2 px-2 py-0.5 text-xs rounded bg-blue-100 hover:bg-blue-200 text-blue-700 border border-blue-200"
            onClick={onShare}
            title="Condividi"
          >
            📤
          </button>
          <button
            className="ml-2 px-2 py-0.5 text-xs rounded bg-amber-100 hover:bg-amber-200 text-amber-700 border border-amber-200"
            onClick={onEditTitle}
            title="Modifica titolo"
          >
            ✏
          </button>
          <button
            className="ml-2 px-2 py-0.5 text-xs rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
            onClick={onToggle}
          >
            {expanded ? 'Nascondi' : 'Espandi'}
          </button>
          <button
            className="ml-2 px-2 py-0.5 text-xs rounded bg-red-100 hover:bg-red-200 text-red-700 border border-red-200"
            onClick={onDeleteRequest}
            title="Elimina"
          >
            🗑
          </button>
        </div>
      </div>

      {Array.isArray(item.ingredienti) && item.ingredienti.length > 0 && (
        <ul className="mt-2 ml-2 list-disc text-xs text-slate-700">
          {item.ingredienti.map((ing, idx) => {
            const label = typeof ing === 'object' && ing !== null ? (ing.n || '') : String(ing || '');
            if (!label) return null;
            return <li key={idx}>{label}</li>;
          })}
        </ul>
      )}

      {socialLinks.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2 items-center">
          {socialLinks.map((s, idx) => (
            <a
              key={s.key + idx}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-slate-600 font-black uppercase whitespace-nowrap text-[10px] hover:bg-blue-100 transition"
              title={s.label}
            >
              {s.icon === "yt" && <span style={{color:'#f00'}}>▶</span>}
              {s.icon === "ig" && <span style={{color:'#C13584'}}>📸</span>}
              {s.icon === "tt" && <span style={{color:'#000'}}>🎵</span>}
              {s.icon === "fb" && <span style={{color:'#1877F3'}}>𝔽</span>}
              {s.icon === "pt" && <span style={{color:'#E60023'}}>📌</span>}
              <span>{s.label}</span>
            </a>
          ))}
        </div>
      )}

      {expanded && (
        <div className="mt-2 p-2 bg-slate-50 rounded text-slate-700 text-xs whitespace-pre-line border border-slate-100">
          {item.testo}
        </div>
      )}
    </div>
  );
}

const ArchiveModal = ({
  showArchivioRicetteModal,
  setShowArchivioRicetteModal,
  renderModalHelpButton,
  renderModalCloseButton,
  archivioItems,
  expandedMap,
  setExpandedMap,
  handleShareArchivioItem,
  handleEditArchivioTitle,
  setArchiveDeleteTarget,
  archiveEditTarget,
  archiveEditTitleDraft,
  setArchiveEditTarget,
  setArchiveEditTitleDraft,
  handleConfirmArchiveTitleEdit,
  archiveDeleteTarget,
  handleDeleteArchivioItem,
  normalizeListItemIdentity,
  getListItemDisplayName
}) => {
  if (!showArchivioRicetteModal) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-[201] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-4"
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
            {renderModalHelpButton("archive-modal", "Aiuto: Archivio personale")}
            <h2 className="flex-1 justify-center text-center text-lg font-bold text-inherit flex items-center gap-2">
              <span>📖</span> ARCHIVIO PERSONALE
            </h2>
            {renderModalCloseButton(() => setShowArchivioRicetteModal(false), "Chiudi archivio personale")}
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-slate-500/5">
            {archivioItems.length === 0 ? (
              <div className="py-20 text-center">
                <span className="text-4xl opacity-20">📭</span>
                <p className="text-slate-400 text-sm mt-2">Nessun salvataggio trovato.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {archivioItems.map((item) => (
                  <ArchiveItemRow
                    key={item.id}
                    item={{
                      ...item,
                      ingredients: item.ingredients || item.add || [], 
                      social_links: Array.isArray(item.social_links) ? item.social_links : (Array.isArray(item.links) ? item.links : []),
                    }}
                    expanded={!!expandedMap[item.id]}
                    onToggle={() => setExpandedMap(prev => ({ ...prev, [item.id]: !prev[item.id] }))}
                    onShare={() => handleShareArchivioItem(item)}
                    onEditTitle={() => handleEditArchivioTitle(item)}
                    onDeleteRequest={() => setArchiveDeleteTarget(item)}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="p-4 lisa-surface border-t border-slate-100">
            <button
              onClick={() => setShowArchivioRicetteModal(false)}
              className="w-full py-3 bg-slate-800 text-white rounded-xl font-bold active:scale-95 transition-transform"
            >
              CHIUDI
            </button>
          </div>
        </div>
      </div>

      {archiveEditTarget &&
        typeof document !== "undefined" &&
        ReactDOM.createPortal(
          <div className="fixed inset-0 z-[500] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="lisa-surface rounded-2xl w-full max-w-sm p-5 shadow-2xl border border-slate-200">
              <h4 className="text-base font-black uppercase text-inherit mb-2">Modifica titolo</h4>
              <p className="text-xs text-slate-500 mb-3">
                Aggiorna il titolo di
                <span className="font-black text-inherit"> "{archiveEditTarget.titolo || "elemento"}"</span>
              </p>
              <input
                type="text"
                value={archiveEditTitleDraft}
                onChange={(e) => setArchiveEditTitleDraft(e.target.value)}
                className="w-full lisa-input-box border rounded-xl px-3 py-2 text-sm font-bold outline-none focus:border-blue-500"
                title="Nuovo titolo"
                aria-label="Nuovo titolo"
                maxLength={120}
                autoFocus
              />
              <div className="flex gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setArchiveEditTarget(null);
                    setArchiveEditTitleDraft("");
                  }}
                  className="w-1/2 bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase"
                >
                  Annulla
                </button>
                <button
                  type="button"
                  onClick={handleConfirmArchiveTitleEdit}
                  className="w-1/2 bg-blue-600 text-white rounded-xl py-2 text-xs font-black uppercase"
                >
                  Salva
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {archiveDeleteTarget &&
        typeof document !== "undefined" &&
        ReactDOM.createPortal(
          <div className="fixed inset-0 z-[490] bg-black/60 backdrop-blur-sm flex items-center justify-center p-6">
            <div className="lisa-surface rounded-2xl w-full max-w-sm p-5 shadow-2xl border border-slate-200">
              <h4 className="text-base font-black uppercase text-inherit mb-2">Conferma eliminazione</h4>
              <p className="text-xs text-slate-500 mb-4">
                Vuoi eliminare definitivamente
                <span className="font-black text-inherit"> "{archiveDeleteTarget.titolo || "elemento"}"</span>?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setArchiveDeleteTarget(null)}
                  className="w-1/2 bg-slate-100 text-slate-700 rounded-xl py-2 text-xs font-black uppercase"
                >
                  Annulla
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const target = archiveDeleteTarget;
                    setArchiveDeleteTarget(null);
                    await handleDeleteArchivioItem(target);
                  }}
                  className="w-1/2 bg-red-600 text-white rounded-xl py-2 text-xs font-black uppercase"
                >
                  Elimina
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default ArchiveModal;
