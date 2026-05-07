
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useShoppingList } from '../useShoppingList';

// Mock del modulo storage
vi.mock('../../utils/storage', () => ({
  setItem: vi.fn(),
  getItem: vi.fn(),
}));

describe('useShoppingList', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should initialize with empty items', () => {
    const { result } = renderHook(() => useShoppingList());
    expect(result.current.items).toEqual([]);
  });

  it('should add an item', () => {
    const { result } = renderHook(() => useShoppingList());
    
    act(() => {
      result.current.addItem({ name: 'Pane', note: 'Integrale' }, 'Forno');
    });

    expect(result.current.items.length).toBe(1);
    expect(result.current.items[0]).toMatchObject({
      name: 'Pane',
      note: 'Integrale',
      category: 'Forno',
      bought: false
    });
  });

  it('should remove an item', () => {
    const { result } = renderHook(() => useShoppingList());
    
    let item;
    act(() => {
      item = result.current.addItem({ name: 'Latte' }, 'Fresco');
    });

    act(() => {
      result.current.removeItem(item.id);
    });

    expect(result.current.items.length).toBe(0);
  });

  it('should toggle bought status', () => {
    const { result } = renderHook(() => useShoppingList());
    
    let item;
    act(() => {
      item = result.current.addItem({ name: 'Mela' });
    });

    act(() => {
      result.current.toggleItemBought(item.id);
    });

    expect(result.current.items[0].bought).toBe(true);

    act(() => {
      result.current.toggleItemBought(item.id);
    });

    expect(result.current.items[0].bought).toBe(false);
  });

  it('should clear bought items', () => {
    const { result } = renderHook(() => useShoppingList());
    
    act(() => {
      const i1 = result.current.addItem({ name: 'A' });
      const i2 = result.current.addItem({ name: 'B' });
      result.current.toggleItemBought(i1.id);
    });

    act(() => {
      result.current.clearBoughtItems();
    });

    expect(result.current.items.length).toBe(1);
    expect(result.current.items[0].name).toBe('B');
  });

  it('should set item category and update categoryMap', () => {
    const { result } = renderHook(() => useShoppingList());
    
    let item;
    act(() => {
      item = result.current.addItem({ name: 'Pasta' });
    });

    act(() => {
      result.current.setItemCategory(item.id, 'Dispensa');
    });

    expect(result.current.items[0].category).toBe('Dispensa');
    expect(result.current.categoryMap['pasta']).toBe('Dispensa');
  });
});
