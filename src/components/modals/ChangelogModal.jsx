import React from 'react';

const ChangelogModal = ({
  showChangelogModal,
  setShowChangelogModal,
  renderModalHelpButton,
  renderModalCloseButton,
  changelogContent
}) => {
  if (!showChangelogModal) return null;

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal-base,3000000)] flex items-center justify-center bg-slate-900/70 backdrop-blur-sm p-4"
      onClick={() => setShowChangelogModal(false)}
    >
      <div
        className="relative lisa-changelog-modal lisa-surface rounded-[2rem] w-full max-w-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="lisa-changelog-header flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100/10">
          {renderModalHelpButton("changelog-modal", "Aiuto: Novità")}
          <h2 className="flex-1 text-center text-base font-black uppercase italic tracking-tight text-inherit">Novità</h2>
          {renderModalCloseButton(() => setShowChangelogModal(false), "Chiudi changelog")}
        </div>
        <pre className="flex-1 overflow-y-auto whitespace-pre-wrap text-xs font-mono px-6 py-4 text-inherit leading-relaxed opacity-90">
          {changelogContent}
        </pre>
      </div>
    </div>
  );
};

export default ChangelogModal;
