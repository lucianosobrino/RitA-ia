
import React from 'react';
import { useShoppingList } from '../hooks/useShoppingList';
import { getListItemDisplayName } from '../utils/formatting';

export const ShoppingListExample = () => {
  const { 
    items, 
    addItem, 
    removeItem, 
    toggleItemBought, 
    clearBoughtItems 
  } = useShoppingList();

  const [inputValue, setInputValue] = React.useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    // Esempio semplice: aggiungiamo come "Altro"
    addItem({ name: inputValue.trim(), note: '' }, 'Altro');
    setInputValue('');
  };

  return (
    <div className="p-4 max-w-md mx-auto bg-white shadow rounded-xl">
      <h2 className="text-xl font-bold mb-4">Lista della Spesa</h2>
      
      <form onSubmit={handleAdd} className="flex gap-2 mb-4">
        <input 
          type="text" 
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Cosa devi comprare?"
          className="flex-1 border rounded px-2 py-1"
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-1 rounded">
          Aggiungi
        </button>
      </form>

      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between border-b pb-2">
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                checked={item.bought} 
                onChange={() => toggleItemBought(item.id)}
              />
              <span className={item.bought ? 'line-through text-slate-400' : ''}>
                {getListItemDisplayName(item)}
              </span>
              <span className="text-[10px] bg-slate-100 px-1 rounded uppercase">
                {item.category}
              </span>
            </div>
            <button 
              onClick={() => removeItem(item.id)}
              className="text-red-500 text-sm"
            >
              Elimina
            </button>
          </li>
        ))}
      </ul>

      {items.some(i => i.bought) && (
        <button 
          onClick={clearBoughtItems}
          className="mt-4 w-full py-2 bg-slate-100 text-slate-600 rounded text-sm font-bold"
        >
          PULISCI COMPRATI
        </button>
      )}
    </div>
  );
};
