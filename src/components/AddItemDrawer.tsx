import { useState, useEffect } from 'react';
import { X, Minus, Plus } from 'lucide-react';
import type { CalculationMode, CartItem } from '../types/shopping';
import { calculateItemSubtotal, formatCurrency } from '../utils/currency';

interface AddItemDrawerProps {
  isOpen: boolean;
  nextItemNumber: number;
  initialPriceCents?: number | null;
  initialName?: string;
  onClose: () => void;
  onAddItem: (item: CartItem) => void;
}

export function AddItemDrawer({
  isOpen,
  nextItemNumber,
  initialPriceCents = null,
  initialName = '',
  onClose,
  onAddItem,
}: AddItemDrawerProps) {
  const [mode, setMode] = useState<CalculationMode>('unit');
  const [priceInput, setPriceInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [weightInput, setWeightInput] = useState('');
  const [promoBuy, setPromoBuy] = useState(3);
  const [promoPay, setPromoPay] = useState(2);

  useEffect(() => {
    if (isOpen) {
      setMode('unit');
      setPriceInput(
        initialPriceCents !== null && initialPriceCents > 0
          ? (initialPriceCents / 100).toFixed(2).replace('.', ',')
          : ''
      );
      setNameInput(initialName);
      setQuantity(1);
      setWeightInput('');
      setPromoBuy(3);
      setPromoPay(2);
    }
  }, [isOpen, initialPriceCents, initialName]);

  if (!isOpen) return null;

  const parseDecimal = (raw: string): number => {
    const normalized = raw.replace(/\./g, '').replace(',', '.').trim();
    const value = parseFloat(normalized);
    return Number.isFinite(value) && value > 0 ? value : 0;
  };

  const unitPriceCents = Math.round(parseDecimal(priceInput) * 100);
  const weightKg = parseDecimal(weightInput);

  const previewSubtotalCents = calculateItemSubtotal({
    mode,
    unitPriceCents,
    quantity,
    weightKg,
    promoBuy,
    promoPay,
  });

  const canSubmit =
    unitPriceCents > 0 && (mode !== 'weight' || weightKg > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    const fallbackName = `Item ${String(nextItemNumber).padStart(2, '0')}`;
    const finalName = nameInput.trim() || fallbackName;

    const newItem: CartItem = {
      id: crypto.randomUUID(),
      name: finalName,
      mode,
      unitPriceCents,
      quantity: mode === 'weight' ? 1 : quantity,
      weightKg: mode === 'weight' ? weightKg : undefined,
      promoBuy: mode === 'promo' ? promoBuy : undefined,
      promoPay: mode === 'promo' ? promoPay : undefined,
      subtotalCents: previewSubtotalCents,
    };

    onAddItem(newItem);
    onClose();
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2 id="drawer-title" className="drawer-title">
            {initialPriceCents !== null ? 'Confirmar Etiqueta' : 'Adicionar Produto'}
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Fechar janela"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <div className="mode-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'unit'}
            className={`mode-tab ${mode === 'unit' ? 'active' : ''}`}
            onClick={() => setMode('unit')}
          >
            Unidade
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'weight'}
            className={`mode-tab ${mode === 'weight' ? 'active' : ''}`}
            onClick={() => setMode('weight')}
          >
            Por Peso (Kg)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'promo'}
            className={`mode-tab ${mode === 'promo' ? 'active' : ''}`}
            onClick={() => setMode('promo')}
          >
            Promoção
          </button>
        </div>

        <form className="drawer-form" onSubmit={handleSubmit}>
          <div className="field-group">
            <label htmlFor="item-price" className="field-label">
              {mode === 'weight' ? 'Preço por Quilo (R$/kg)' : 'Preço Unitário'}
            </label>
            <div className="price-input-wrapper">
              <span className="price-prefix mono">R$</span>
              <input
                id="item-price"
                type="text"
                inputMode="decimal"
                className="price-input mono"
                placeholder="0,00"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <div className="field-group">
            <label htmlFor="item-name" className="field-label">
              Nome do Produto (opcional)
            </label>
            <input
              id="item-name"
              type="text"
              className="text-input"
              placeholder={`Ex: Arroz 5kg (ou deixará como Item ${String(nextItemNumber).padStart(2, '0')})`}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
            />
          </div>

          {mode === 'unit' && (
            <div className="inline-row">
              <span className="field-label">Quantidade</span>
              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Diminuir quantidade"
                >
                  <Minus size={15} strokeWidth={2} />
                </button>
                <span className="mono qty-value">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                >
                  <Plus size={15} strokeWidth={2} />
                </button>
              </div>
            </div>
          )}

          {mode === 'weight' && (
            <div className="field-group">
              <label htmlFor="item-weight" className="field-label">
                Peso na Balança (kg)
              </label>
              <input
                id="item-weight"
                type="text"
                inputMode="decimal"
                className="text-input mono"
                placeholder="Ex: 0,450"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
              />
            </div>
          )}

          {mode === 'promo' && (
            <>
              <div className="inline-row">
                <span className="field-label">Quantidade levada</span>
                <div className="qty-stepper">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Diminuir quantidade"
                  >
                    <Minus size={15} strokeWidth={2} />
                  </button>
                  <span className="mono qty-value">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Aumentar quantidade"
                  >
                    <Plus size={15} strokeWidth={2} />
                  </button>
                </div>
              </div>

              <div className="promo-rule-grid">
                <div className="field-group">
                  <label htmlFor="promo-buy" className="field-label">
                    Leve (unidades)
                  </label>
                  <input
                    id="promo-buy"
                    type="number"
                    min={2}
                    className="text-input mono"
                    value={promoBuy}
                    onChange={(e) => setPromoBuy(Math.max(2, Number(e.target.value)))}
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="promo-pay" className="field-label">
                    Pague (unidades)
                  </label>
                  <input
                    id="promo-pay"
                    type="number"
                    min={1}
                    max={promoBuy - 1}
                    className="text-input mono"
                    value={promoPay}
                    onChange={(e) =>
                      setPromoPay(Math.min(promoBuy - 1, Math.max(1, Number(e.target.value))))
                    }
                  />
                </div>
              </div>
            </>
          )}

          <div className="drawer-preview">
            <span>SUBTOTAL DO ITEM</span>
            <strong className="mono">{formatCurrency(previewSubtotalCents)}</strong>
          </div>

          <button type="submit" className="btn-confirm-item" disabled={!canSubmit}>
            Adicionar ao Carrinho
          </button>
        </form>
      </div>
    </div>
  );
}