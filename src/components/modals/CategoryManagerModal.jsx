import React from "react";
import ReactDOM from "react-dom";

const CategoryManagerModal = ({
  showCategoryManager,
  setShowCategoryManager,
  renderModalHelpButton,
  modalTopIconButtonClass,
  tempCategoryName,
  setTempCategoryName,
  tempCategoryIcon,
  setTempCategoryIcon,
  handleAddCategory,
  categories,
  handleRemoveCategory,
  handleEditCategory,
  isEditing,
  setEditingCategory,
  setIconWasManuallyEdited,
  CATEGORIES,
  renderModalCloseButton
}) => {
  const [showIconPicker, setShowIconPicker] = React.useState(false);
  const [iconSearch, setIconSearch] = React.useState("");

  if (!showCategoryManager || typeof document === "undefined") return null;

  // Lista icone con parole chiave per la ricerca - TUTTE CORRETTE CON EMOJI
  const quickIcons = [
    { char: "🍎", tags: "mela apple frutto fruit rosso red" },
    { char: "🥦", tags: "broccoli verdura vegetable verde green" },
    { char: "🥩", tags: "carne meat bistecca steak" },
    { char: "🧀", tags: "formaggio cheese latticini dairy" },
    { char: "🐟", tags: "pesce fish mare sea" },
    { char: "🍞", tags: "pane bread forno bakery" },
    { char: "🥫", tags: "lattina can conserva dispensa pantry" },
    { char: "🥤", tags: "bibita drink soda cola" },
    { char: "🧊", tags: "ghiaccio ice freddo cold" },
    { char: "🥛", tags: "latte milk latticini dairy" },
    { char: "🍳", tags: "uovo egg colazione breakfast" },
    { char: "🍗", tags: "pollo chicken carne meat" },
    { char: "🍕", tags: "pizza cena dinner" },
    { char: "🍝", tags: "pasta spaghetti primo" },
    { char: "🍦", tags: "gelato ice cream dolce sweet freddo cold" },
    { char: "🍫", tags: "cioccolato chocolate dolce sweet" },
    { char: "☕", tags: "caffe coffee colazione breakfast bevanda drink" },
    { char: "🍷", tags: "vino wine alcol bevanda drink" },
    { char: "🍺", tags: "birra beer alcol bevanda drink" },
    { char: "🍯", tags: "miele honey dolce sweet dispensa pantry" },
    { char: "🧂", tags: "sale salt condimento seasoning" },
    { char: "🥐", tags: "cornetto croissant colazione breakfast forno bakery" },
    { char: "🥨", tags: "bretzel snack forno bakery" },
    { char: "🥯", tags: "bagel colazione breakfast forno bakery" },
    { char: "🥞", tags: "pancake colazione breakfast dolce sweet" },
    { char: "🍟", tags: "patatine fries snack" },
    { char: "🍔", tags: "hamburger panino burger" },
    { char: "🌭", tags: "hotdog panino" },
    { char: "🌮", tags: "taco messicano" },
    { char: "🌯", tags: "burrito messicano" },
    { char: "🥙", tags: "kebab panino" },
    { char: "🧆", tags: "falafel vegetariano" },
    { char: "🥘", tags: "paella riso rice cena dinner" },
    { char: "🍲", tags: "zuppa soup cena dinner" },
    { char: "🥣", tags: "ciotola bowl colazione breakfast" },
    { char: "🥗", tags: "insalata salad verdura vegetable" },
    { char: "🍿", tags: "popcorn snack" },
    { char: "🧈", tags: "burro butter latticini dairy" },
    { char: "🥚", tags: "uovo egg" },
    { char: "🧇", tags: "waffle colazione breakfast dolce sweet" },
    { char: "🥓", tags: "bacon pancetta carne meat" },
    { char: "🍖", tags: "carne meat osso bone" },
    { char: "🍜", tags: "ramen pasta noodles" },
    { char: "🍱", tags: "bento giapponese sushi" },
    { char: "🍘", tags: "snack riso rice" },
    { char: "🍙", tags: "onigiri riso rice" },
    { char: "🍚", tags: "riso rice" },
    { char: "🍛", tags: "curry riso rice" },
    { char: "🍠", tags: "patata dolce potato" },
    { char: "🍢", tags: "spiedino snack" },
    { char: "🍣", tags: "sushi pesce fish" },
    { char: "🍤", tags: "tempura gambero shrimp pesce fish" },
    { char: "🍥", tags: "surimi pesce fish" },
    { char: "🥮", tags: "dolce mooncake" },
    { char: "🍡", tags: "dango dolce" },
    { char: "🥟", tags: "ravioli dumpling" },
    { char: "🥠", tags: "biscotto fortune cookie" },
    { char: "🥡", tags: "asporto takeout" },
    { char: "🍧", tags: "granita ice freddo cold dolce sweet" },
    { char: "🍨", tags: "gelato ice cream dolce sweet freddo cold" },
    { char: "🍩", tags: "donut dolce sweet" },
    { char: "🍪", tags: "biscotto cookie dolce sweet snack" },
    { char: "🎂", tags: "torta cake compleanno birthday dolce sweet" },
    { char: "🍰", tags: "torta cake dolce sweet" },
    { char: "🧁", tags: "cupcake dolce sweet" },
    { char: "🥧", tags: "torta pie dolce sweet" },
    { char: "🍭", tags: "lecca lecca lollipop dolce sweet" },
    { char: "🍮", tags: "budino pudding dolce sweet" },
    { char: "🍼", tags: "biberon latte milk neonato baby" },
    { char: "🍵", tags: "te tea bevanda drink" },
    { char: "🍶", tags: "sake alcol bevanda drink" },
    {
      char: "🍾",
      tags: "champagne spumante alcol bevanda drink festeggiamento celebration",
    },
    { char: "🍸", tags: "cocktail alcol bevanda drink" },
    { char: "🍹", tags: "cocktail bevanda drink tropicale" },
    {
      char: "🍻",
      tags: "birre beers alcol bevanda drink festeggiamento celebration",
    },
    {
      char: "🥂",
      tags: "brindisi cheers alcol bevanda drink festeggiamento celebration",
    },
    { char: "🥃", tags: "whisky alcol bevanda drink" },
    { char: "🧃", tags: "succo juice bevanda drink" },
    { char: "🧉", tags: "mate bevanda drink" },
    { char: "🥢", tags: "bacchette chopsticks orientale" },
    {
      char: "🍽️",
      tags: "piatto plate cena dinner pranzo lunch posate cutlery",
    },
    { char: "🍴", tags: "forchetta fork coltello knife posate cutlery" },
    { char: "🥄", tags: "cucchiaio spoon posate cutlery" },
    { char: "🔪", tags: "coltello knife cucina kitchen" },
    { char: "🏺", tags: "anfora dispensa pantry" },
    { char: "🍇", tags: "uva grapes frutta fruit" },
    { char: "🍈", tags: "melone melon frutta fruit" },
    { char: "🍉", tags: "anguria watermelon frutta fruit" },
    { char: "🍊", tags: "arancia orange agrume citrus frutta fruit" },
    { char: "🍋", tags: "limone lemon agrume citrus frutta fruit" },
    { char: "🍌", tags: "banana frutta fruit" },
    { char: "🍍", tags: "ananas pineapple frutta fruit tropicale" },
    { char: "🥭", tags: "mango frutta fruit tropicale" },
    { char: "🍏", tags: "mela verde green apple frutta fruit" },
    { char: "🍐", tags: "pera pear frutta fruit" },
    { char: "🍑", tags: "pesca peach frutta fruit" },
    { char: "🍒", tags: "ciliegie cherries frutta fruit" },
    { char: "🍓", tags: "fragola strawberry frutta fruit" },
    { char: "🫐", tags: "mirtilli blueberries frutta fruit" },
    { char: "🥝", tags: "kiwi frutta fruit" },
    { char: "🍅", tags: "pomodoro tomato verdura vegetable" },
    { char: "🫒", tags: "oliva olive dispensa pantry" },
    { char: "🥥", tags: "cocco coconut frutta fruit tropicale" },
    { char: "🥑", tags: "avocado frutta fruit verdura vegetable" },
    { char: "🍆", tags: "melanzana eggplant verdura vegetable" },
    { char: "🥔", tags: "patata potato verdura vegetable" },
    { char: "🥕", tags: "carota carrot verdura vegetable" },
    { char: "🌽", tags: "mais corn verdura vegetable" },
    { char: "🫑", tags: "peperone pepper verdura vegetable" },
    { char: "🥒", tags: "cetriolo cucumber verdura vegetable" },
    { char: "🥬", tags: "insalata leafy green verdura vegetable" },
    { char: "🧄", tags: "aglio garlic verdura vegetable condimento" },
    { char: "🧅", tags: "cipolla onion verdura vegetable condimento" },
    { char: "🍄", tags: "fungo mushroom verdura vegetable" },
    { char: "🥜", tags: "arachidi peanuts snack" },
    { char: "🫘", tags: "fagioli beans dispensa pantry" },
    { char: "🌰", tags: "castagna chestnut" },
    { char: "🧼", tags: "sapone soap igiene hygiene pulizia cleaning" },
    {
      char: "🧻",
      tags: "carta igienica toilet paper casa home igiene hygiene",
    },
    { char: "🧴", tags: "lozione lotion crema igiene hygiene" },
    { char: "🧺", tags: "cesto basket bucato laundry casa home" },
    { char: "🧹", tags: "scopa broom pulizia cleaning casa home" },
    { char: "🧤", tags: "guanti gloves protezione" },
    { char: "🚿", tags: "doccia shower bagno bathroom igiene hygiene" },
    { char: "🛁", tags: "vasca bathtub bagno bathroom igiene hygiene" },
    { char: "🚽", tags: "wc toilet bagno bathroom igiene hygiene" },
    { char: "🪥", tags: "spazzolino toothbrush denti teeth igiene hygiene" },
    { char: "🪒", tags: "rasoio razor barba shave igiene hygiene" },
    { char: "🧯", tags: "estintore fire extinguisher sicurezza safety" },
    { char: "🕯️", tags: "candela candle casa home" },
    { char: "🔋", tags: "batteria battery energia power" },
    { char: "🔌", tags: "spina plug elettricita electricity" },
    { char: "💡", tags: "lampadina light bulb idea luce light" },
    { char: "🔦", tags: "torcia flashlight luce light" },
    { char: "🛠️", tags: "attrezzi tools riparazione fix" },
    { char: "🔨", tags: "martello hammer attrezzi tools" },
    { char: "🪛", tags: "cacciavite screwdriver attrezzi tools" },
    { char: "🔧", tags: "chiave inglese wrench attrezzi tools" },
    { char: "🪜", tags: "scala ladder casa home" },
    {
      char: "🪠",
      tags: "sturalavandini plunger pulizia cleaning bagno bathroom",
    },
    { char: "🛀", tags: "bagno bath igiene hygiene" },
    { char: "🪣", tags: "secchio bucket pulizia cleaning" },
    { char: "🧽", tags: "spugna sponge pulizia cleaning" },
    { char: "🪤", tags: "trappola trap casa home" },
    { char: "📦", tags: "pacco box spedizione shipping" },
    { char: "📁", tags: "cartella folder documenti documents ufficio office" },
    {
      char: "💊",
      tags: "pillola pill medicina medicine salute health farmacia pharmacy",
    },
    { char: "🩹", tags: "cerotto bandage salute health farmacia pharmacy" },
    { char: "🩺", tags: "stetoscopio stethoscope medico doctor salute health" },
    { char: "🪴", tags: "pianta plant casa home giardino garden" },
    { char: "🐾", tags: "impronte paws animali pets" },
    { char: "🐶", tags: "cane dog animali pets" },
    { char: "🐱", tags: "gatto cat animali pets" },
    { char: "🐰", tags: "coniglio rabbit animali pets" },
    { char: "🦊", tags: "volpe fox animali" },
    { char: "🐻", tags: "orso bear animali" },
    { char: "🐼", tags: "panda animali" },
    { char: "🐨", tags: "koala animali" },
    { char: "🐯", tags: "tigre tiger animali" },
    { char: "🦁", tags: "leone lion animali" },
    { char: "🐮", tags: "mucca cow animali" },
    { char: "🐷", tags: "maiale pig animali" },
    { char: "🐸", tags: "rana frog animali" },
    { char: "🐒", tags: "scimmia monkey animali" },
    { char: "🐔", tags: "gallina chicken animali" },
    { char: "🐧", tags: "pinguino penguin animali" },
    { char: "🐦", tags: "uccello bird animali" },
    { char: "🦆", tags: "anatra duck animali" },
    { char: "🦅", tags: "aquila eagle animali" },
    { char: "🦉", tags: "gufo owl animali" },
    { char: "🦇", tags: "pipistrello bat animali" },
    { char: "🐺", tags: "lupo wolf animali" },
    { char: "🐗", tags: "cinghiale boar animali" },
    { char: "🐴", tags: "cavallo horse animali" },
    { char: "🦄", tags: "unicorno unicorn animali" },
    { char: "🐝", tags: "ape bee insetti insects" },
    { char: "🪱", tags: "verme worm insetti insects" },
    { char: "🐛", tags: "bruco caterpillar insetti insects" },
    { char: "🦋", tags: "farfalla butterfly insetti insects" },
    { char: "🐌", tags: "lumaca snail insetti insects" },
    { char: "🐞", tags: "coccinella ladybug insetti insects" },
    { char: "🐜", tags: "formica ant insetti insects" },
    { char: "🦗", tags: "grillo cricket insetti insects" },
    { char: "🕷️", tags: "ragno spider insetti insects" },
    { char: "👶", tags: "neonato baby persona person" },
    { char: "👓", tags: "occhiali glasses vista vision" },
    { char: "🎒", tags: "zaino backpack scuola school" },
    { char: "👒", tags: "cappello hat abbigliamento clothing" },
    { char: "👔", tags: "cravatta tie abbigliamento clothing ufficio office" },
    { char: "🧥", tags: "cappotto coat abbigliamento clothing" },
    { char: "🧣", tags: "sciarpa scarf abbigliamento clothing" },
    { char: "👜", tags: "borsa handbag abbigliamento clothing" },
    { char: "👛", tags: "borsellino purse abbigliamento clothing" },
    { char: "👗", tags: "vestito dress abbigliamento clothing" },
    { char: "👕", tags: "maglietta tshirt abbigliamento clothing" },
    { char: "👖", tags: "pantaloni jeans abbigliamento clothing" },
    { char: "🩳", tags: "pantaloncini shorts abbigliamento clothing" },
    { char: "👙", tags: "bikini mare sea abbigliamento clothing" },
    { char: "👘", tags: "kimono abbigliamento clothing" },
    { char: "💄", tags: "rossetto lipstick bellezza beauty trucco makeup" },
    { char: "💍", tags: "anello ring gioielli jewelry" },
    { char: "💎", tags: "diamante diamond gioielli jewelry" },
    { char: "🏮", tags: "lanterna lantern luce light" },
    { char: "📔", tags: "quaderno notebook scuola school ufficio office" },
    { char: "📕", tags: "libro book scuola school" },
    { char: "📖", tags: "libro aperto book scuola school" },
    { char: "📗", tags: "libro book scuola school" },
    { char: "📘", tags: "libro book scuola school" },
    { char: "📙", tags: "libro book scuola school" },
    { char: "📚", tags: "libri books scuola school" },
    { char: "📓", tags: "quaderno notebook" },
    { char: "📒", tags: "quaderno notebook" },
    { char: "📜", tags: "pergamena scroll" },
    { char: "📄", tags: "foglio document" },
    { char: "🗞️", tags: "giornale newspaper" },
    { char: "📰", tags: "giornale newspaper" },
    { char: "📑", tags: "segnalibri bookmarks" },
    { char: "🔖", tags: "segnalibro bookmark" },
    { char: "🏷️", tags: "etichetta label" },
    { char: "💰", tags: "soldi money ricchezza wealth" },
    { char: "🪙", tags: "moneta coin soldi money" },
    { char: "💴", tags: "yen soldi money" },
    { char: "💵", tags: "dollari dollars soldi money" },
    { char: "💶", tags: "euro soldi money" },
    { char: "💷", tags: "sterline pounds soldi money" },
    { char: "💸", tags: "soldi volanti money" },
    { char: "💳", tags: "carta credito credit card pagamenti payments" },
    { char: "🧾", tags: "scontrino receipt pagamenti payments" },
    { char: "💹", tags: "grafico chart borsa stock market" },
  ];

  const filteredIcons = quickIcons.filter(
    (icon) =>
      icon.tags.toLowerCase().includes(iconSearch.toLowerCase()) ||
      icon.char.includes(iconSearch),
  );

  // Unifica e ordina i reparti, filtrando quelli non validi
  const allCategories = [
    ...CATEGORIES,
    ...categories.filter((c) => !CATEGORIES.some((sys) => sys.id === c.id)),
  ]
    .filter((c) => c && c.name && String(c.name).trim() !== "")
    .sort((a, b) => {
      const nameA = String(a?.name || "").toUpperCase();
      const nameB = String(b?.name || "").toUpperCase();
      if (nameA === "ALTRO") return 1;
      if (nameB === "ALTRO") return -1;
      return (a?.name || "").localeCompare(b?.name || "", "it");
    });

  return ReactDOM.createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[var(--z-modal-base,3000000)] flex items-center justify-center p-3 sm:p-4">
      <div
        className="relative lisa-surface rounded-[2.5rem] w-full max-w-md p-5 sm:p-6 shadow-2xl flex flex-col"
        style={{
          maxHeight:
            "calc(var(--lisa-vh, 100vh) - var(--lisa-safe-top, 0px) - 0.75rem)",
        }}
      >
        {renderModalCloseButton(() => setShowCategoryManager(false))}

        <div className="flex items-center justify-between mb-4">
          <h3 className="flex-1 text-center text-lg font-black text-inherit uppercase italic">
            Gestione Reparti
          </h3>
          <div className="w-8 h-8 shrink-0" aria-hidden="true" />
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex gap-2 items-center">
            <div className="relative shrink-0">
              <div
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="w-12 h-11 bg-slate-50 border-2 border-slate-100 rounded-xl flex items-center justify-center text-xl cursor-pointer hover:border-blue-400 transition-colors shadow-sm"
              >
                {tempCategoryIcon || "📁"}
              </div>
              <div className="absolute -bottom-4 left-0 right-0 text-center text-[8px] font-black uppercase text-slate-400">
                Icona
              </div>
            </div>

            <input
              type="text"
              value={tempCategoryName}
              onChange={(e) => setTempCategoryName(e.target.value)}
              placeholder="Nome reparto..."
              className="flex-1 min-w-0 h-11 bg-slate-50 border-2 border-slate-100 rounded-xl px-3 text-sm font-bold lisa-focus-accent outline-none"
            />

            <div className="flex gap-1 shrink-0 items-center">
              <button
                onClick={handleAddCategory}
                className={`${isEditing ? "bg-emerald-600 px-2 py-2" : "lisa-bg-accent w-11 h-11"} text-white flex items-center justify-center rounded-xl active:scale-95 transition-all shadow-md`}
                style={isEditing ? { backgroundColor: "#059669" } : {}}
                title={isEditing ? "Salva modifiche" : "Aggiungi reparto"}
              >
                {isEditing ? (
                  <div className="flex items-center gap-1">
                    <svg
                      viewBox="0 0 24 24"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.5"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span className="text-[9px] font-black uppercase">
                      SALVA
                    </span>
                  </div>
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  >
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                )}
              </button>
              {isEditing && (
                <button
                  onClick={() => {
                    setEditingCategory(null);
                    setTempCategoryName("");
                    setTempCategoryIcon("");
                  }}
                  className="bg-slate-100 text-slate-500 w-9 h-9 flex items-center justify-center rounded-xl active:scale-95 transition-all shadow-sm"
                  title="Annulla"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto pr-2">
          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-3 px-1">
            Elenco Reparti
          </div>
          <div className="grid grid-cols-2 gap-2">
            {allCategories.map((c) => {
              const isUser = String(c.id).startsWith("user_");
              const isAltro = (c?.name || "").toUpperCase() === "ALTRO";

              return (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-2 lisa-list-surface rounded-xl border border-slate-100/10 group"
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-lg">{c.icon}</span>
                    <span className="font-bold text-inherit text-[10px] uppercase truncate">
                      {c.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {!isAltro && (
                      <>
                        <button
                          onClick={() => handleEditCategory(c.name)}
                          className="text-slate-400 p-1 hover:bg-slate-100 hover:text-blue-500 rounded-lg transition-colors"
                          title="Modifica"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="12"
                            height="12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleRemoveCategory(c.name)}
                          className="text-rose-500 p-1 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Rimuovi"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            width="12"
                            height="12"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Icon Picker Overlay */}
      {showIconPicker && (
        <div className="fixed inset-0 z-[var(--z-modal-confirm,4000000)] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => {
              setShowIconPicker(false);
              setIconSearch("");
            }}
          />
          <div className="relative bg-white rounded-[2.5rem] w-full max-w-md p-6 shadow-2xl flex flex-col max-h-[85vh]">
            <div className="flex flex-col mb-4 px-2 gap-3">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-black uppercase italic text-slate-800 tracking-wider">
                  Libreria Icone
                </h4>
                <button
                  onClick={() => {
                    setShowIconPicker(false);
                    setIconSearch("");
                  }}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={iconSearch}
                  onChange={(e) => setIconSearch(e.target.value)}
                  placeholder="Cerca icona (es. carne, mela...)"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-blue-400 transition-colors"
                  autoFocus
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300">
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
              <div
                className="grid grid-cols-6 gap-2 pb-6"
                style={{
                  minWidth: 0,
                  gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
                }}
              >
                {filteredIcons.length > 0 ? (
                  filteredIcons.map((icon, idx) => (
                    <button
                      key={`${icon.char}-${idx}`}
                      onClick={() => {
                        setTempCategoryIcon(icon.char);
                        setIconWasManuallyEdited(true);
                        setShowIconPicker(false);
                        setIconSearch("");
                      }}
                      className="flex items-center justify-center text-2xl hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all active:scale-90 border border-transparent hover:border-blue-100 shadow-sm bg-slate-50/50"
                      title={icon.tags}
                      style={{ width: "2.5rem", height: "2.5rem", minWidth: 0 }}
                    >
                      {icon.char}
                    </button>
                  ))
                ) : (
                  <div className="col-span-full text-center py-10 w-full">
                    <span className="text-4xl mb-3 block">🔎</span>
                    <p className="text-[10px] font-black uppercase text-slate-400">
                      Nessuna icona trovata
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body,
  );
};

export default CategoryManagerModal;
