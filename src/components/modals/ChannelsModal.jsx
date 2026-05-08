import React from 'react';

const ChannelsModal = ({
  showChannelsModal,
  setShowChannelsModal,
  recipeChannels,
  setRecipeChannels,
  DEFAULT_CHANNELS,
  modalTopIconButtonClass
}) => {
  if (!showChannelsModal) return null;

  const currentChannels = Array.isArray(recipeChannels) ? recipeChannels : DEFAULT_CHANNELS;

  const handleToggleChannel = (id) => {
    const updated = currentChannels.map(ch => 
      ch.id === id ? { ...ch, active: !ch.active } : ch
    );
    setRecipeChannels(updated);
  };

  const moveChannel = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= currentChannels.length) return;
    const updated = [...currentChannels];
    const [moved] = updated.splice(index, 1);
    updated.splice(newIndex, 0, moved);
    setRecipeChannels(updated);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[2000] flex items-center justify-center p-3 sm:p-4">
      <div className="relative lisa-surface rounded-[2.5rem] w-full max-w-md p-5 sm:p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <button
          onClick={() => setShowChannelsModal(false)}
          className={`absolute top-3 right-3 ${modalTopIconButtonClass}`}
          title="Chiudi"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        <h3 className="text-center text-lg font-black text-inherit uppercase italic mb-4">
          Canali Ricette
        </h3>

        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {currentChannels.map((channel, idx) => (
            <div 
              key={channel.id} 
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                channel.active ? "bg-slate-500/10 border-slate-200/20" : "bg-slate-500/5 border-slate-100/10 opacity-60 grayscale"
              }`}
            >
              <button 
                onClick={() => handleToggleChannel(channel.id)}
                className={`w-10 h-10 flex items-center justify-center rounded-lg border transition-all ${
                  channel.active ? "bg-blue-600 border-blue-700 text-white" : "bg-slate-500/10 border-slate-200/20 text-slate-400"
                }`}
              >
                {channel.active ? (
                   <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="3">
                     <polyline points="20 6 9 17 4 12" />
                   </svg>
                ) : (
                   <div className="w-3 h-3 rounded-full bg-slate-300" />
                )}
              </button>

              <div className="flex-1">
                <p className="text-xs font-black uppercase text-inherit opacity-90">{channel.label || channel.name}</p>
                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter">{channel.domain || channel.type}</p>
              </div>

              <div className="flex flex-col gap-1">
                <button 
                  disabled={idx === 0}
                  onClick={() => moveChannel(idx, -1)}
                  className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-20"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="18 15 12 9 6 15" />
                  </svg>
                </button>
                <button 
                  disabled={idx === currentChannels.length - 1}
                  onClick={() => moveChannel(idx, 1)}
                  className="p-1 text-slate-400 hover:text-blue-600 disabled:opacity-20"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-blue-600/10 rounded-xl border border-blue-500/20">
          <p className="text-[10px] text-blue-500 font-bold italic leading-tight">
            Trascina o usa le frecce per impostare la priorità di ricerca. I canali in alto verranno consultati per primi.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChannelsModal;
