import type { CartItem, ShoppingSession } from '../types/shopping';

const ACTIVE_CART_KEY = 'conta_certa_active_cart_v1';
const HISTORY_KEY = 'conta_certa_history_v1';

export interface ActiveCartState {
  items: CartItem[];
  budgetCents: number | null;
}

export function loadActiveCart(): ActiveCartState {
  try {
    const raw = localStorage.getItem(ACTIVE_CART_KEY);
    if (!raw) return { items: [], budgetCents: null };

    const parsed = JSON.parse(raw) as ActiveCartState;
    return {
      items: Array.isArray(parsed.items) ? parsed.items : [],
      budgetCents: typeof parsed.budgetCents === 'number' ? parsed.budgetCents : null,
    };
  } catch {
    return { items: [], budgetCents: null };
  }
}

export function saveActiveCart(state: ActiveCartState): void {
  try {
    localStorage.setItem(ACTIVE_CART_KEY, JSON.stringify(state));
  } catch {
    // Ignora falhas caso o navegador bloqueie armazenamento local
  }
}

export function loadPurchaseHistory(): ShoppingSession[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw) as ShoppingSession[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePurchaseToHistory(session: ShoppingSession): ShoppingSession[] {
  const current = loadPurchaseHistory();
  const updated = [session, ...current];
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignora falhas de cota
  }
  return updated;
}

export function deletePurchaseFromHistory(id: string): ShoppingSession[] {
  const current = loadPurchaseHistory();
  const updated = current.filter((session) => session.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch {
    // Ignora falhas de cota
  }
  return updated;
}