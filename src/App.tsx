import { useState, useRef, useEffect } from 'react';
import { Receipt, RotateCcw } from 'lucide-react';
import type { CartItem, ShoppingSession } from './types/shopping';
import { calculateCartTotal, calculateItemSubtotal } from './utils/currency';
import {
  loadActiveCart,
  saveActiveCart,
  loadPurchaseHistory,
  savePurchaseToHistory,
  deletePurchaseFromHistory,
} from './utils/storage';
import { BudgetHeader } from './components/BudgetHeader';
import { CartItemRow } from './components/CartItemRow';
import { BottomActionBar } from './components/BottomActionBar';
import { AddItemDrawer } from './components/AddItemDrawer';
import { CameraScannerModal } from './components/CameraScannerModal';
import { CheckoutReceiptModal } from './components/CheckoutReceiptModal';
import { HistoryModal } from './components/HistoryModal';

function App() {
  const [items, setItems] = useState<CartItem[]>(() => loadActiveCart().items);
  const [budgetCents, setBudgetCents] = useState<number | null>(() => loadActiveCart().budgetCents);
  const [history, setHistory] = useState<ShoppingSession[]>(() => loadPurchaseHistory());

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const [prefilledPriceCents, setPrefilledPriceCents] = useState<number | null>(null);
  const [prefilledName, setPrefilledName] = useState('');
  const [lastDeleted, setLastDeleted] = useState<{ item: CartItem; index: number } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveActiveCart({ items, budgetCents });
  }, [items, budgetCents]);

  const totalCents = calculateCartTotal(items);

  const handleOpenManualDrawer = () => {
    setPrefilledPriceCents(null);
    setPrefilledName('');
    setIsDrawerOpen(true);
  };

  const handleLabelDetected = (result: { priceCents: number | null; detectedName: string }) => {
    setPrefilledPriceCents(result.priceCents ?? 0);
    setPrefilledName(result.detectedName);
    setIsDrawerOpen(true);
  };

  const handleAddItem = (newItem: CartItem) => {
    setItems((prevItems) => [newItem, ...prevItems]);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id !== id || item.mode === 'weight') return item;

        const nextQuantity = Math.max(1, item.quantity + delta);
        const nextSubtotal = calculateItemSubtotal({
          mode: item.mode,
          unitPriceCents: item.unitPriceCents,
          quantity: nextQuantity,
          promoBuy: item.promoBuy,
          promoPay: item.promoPay,
        });

        return {
          ...item,
          quantity: nextQuantity,
          subtotalCents: nextSubtotal,
        };
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return;

    const removedItem = items[index];
    setItems((prev) => prev.filter((item) => item.id !== id));
    setLastDeleted({ item: removedItem, index });

    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }

    undoTimerRef.current = window.setTimeout(() => {
      setLastDeleted(null);
    }, 4000);
  };

  const handleUndoDelete = () => {
    if (!lastDeleted) return;

    setItems((prev) => {
      const updated = [...prev];
      updated.splice(lastDeleted.index, 0, lastDeleted.item);
      return updated;
    });

    setLastDeleted(null);
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
  };

  const handleConfirmFinish = (session: ShoppingSession) => {
    const updatedHistory = savePurchaseToHistory(session);
    setHistory(updatedHistory);
    setItems([]);
    setLastDeleted(null);
    setIsCheckoutOpen(false);
  };

  const handleDeleteHistorySession = (id: string) => {
    const updatedHistory = deletePurchaseFromHistory(id);
    setHistory(updatedHistory);
  };

  return (
    <main className="app-shell">
      <BudgetHeader
        totalCents={totalCents}
        budgetCents={budgetCents}
        hasItems={items.length > 0}
        historyCount={history.length}
        onUpdateBudget={setBudgetCents}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenCheckout={() => setIsCheckoutOpen(true)}
      />

      <section className="cart-list-area" aria-label="Itens do carrinho">
        {items.length === 0 ? (
          <div className="empty-receipt">
            <Receipt size={32} strokeWidth={1.5} color="var(--text-muted)" />
            <p>Seu carrinho está vazio</p>
            <span>
              Aponte a câmera para a etiqueta da prateleira ou digite o valor do produto abaixo.
            </span>
          </div>
        ) : (
          items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemoveItem}
            />
          ))
        )}
      </section>

      {lastDeleted && (
        <div className="undo-toast" role="status">
          <span>"{lastDeleted.item.name}" removido</span>
          <button type="button" onClick={handleUndoDelete}>
            <RotateCcw size={13} strokeWidth={2} />
            <span>Desfazer</span>
          </button>
        </div>
      )}

      <BottomActionBar
        totalCents={totalCents}
        itemCount={items.length}
        onOpenCamera={() => setIsCameraOpen(true)}
        onOpenManualInput={handleOpenManualDrawer}
      />

      <CameraScannerModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onDetected={handleLabelDetected}
      />

      <AddItemDrawer
        isOpen={isDrawerOpen}
        nextItemNumber={items.length + 1}
        initialPriceCents={prefilledPriceCents}
        initialName={prefilledName}
        onClose={() => setIsDrawerOpen(false)}
        onAddItem={handleAddItem}
      />

      <CheckoutReceiptModal
        isOpen={isCheckoutOpen}
        items={items}
        totalCents={totalCents}
        budgetCents={budgetCents}
        onClose={() => setIsCheckoutOpen(false)}
        onConfirmFinish={handleConfirmFinish}
      />

      <HistoryModal
        isOpen={isHistoryOpen}
        sessions={history}
        onClose={() => setIsHistoryOpen(false)}
        onDeleteSession={handleDeleteHistorySession}
      />
    </main>
  );
}

export default App;