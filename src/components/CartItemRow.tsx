import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem } from '../types/shopping';
import { formatCurrency } from '../utils/currency';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
}

export function CartItemRow({ item, onUpdateQuantity, onRemove }: CartItemRowProps) {
  const renderCalculationDetail = () => {
    if (item.mode === 'weight' && item.weightKg !== undefined) {
      const formattedWeight = item.weightKg.toFixed(3).replace('.', ',');
      return `${formattedWeight} kg × ${formatCurrency(item.unitPriceCents)}/kg`;
    }

    if (item.mode === 'promo' && item.promoBuy && item.promoPay) {
      return `${item.quantity} un × ${formatCurrency(item.unitPriceCents)} (Leve ${item.promoBuy}, Pague ${item.promoPay})`;
    }

    return `${item.quantity} un × ${formatCurrency(item.unitPriceCents)}`;
  };

  return (
    <article className="cart-item-row">
      <div className="cart-item-info">
        <h2 className="cart-item-name">{item.name}</h2>
        <span className="cart-item-subtotal mono">{formatCurrency(item.subtotalCents)}</span>
      </div>

      <div className="cart-item-actions">
        <p className="cart-item-detail mono">{renderCalculationDetail()}</p>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {item.mode !== 'weight' ? (
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, -1)}
                disabled={item.quantity <= 1}
                aria-label="Diminuir quantidade"
              >
                <Minus size={14} strokeWidth={2} />
              </button>
              <span className="mono qty-value">{item.quantity}</span>
              <button
                type="button"
                onClick={() => onUpdateQuantity(item.id, 1)}
                aria-label="Aumentar quantidade"
              >
                <Plus size={14} strokeWidth={2} />
              </button>
            </div>
          ) : (
            <span className="weight-badge">BALANÇA</span>
          )}

          <button
            type="button"
            className="delete-item-btn"
            onClick={() => onRemove(item.id)}
            aria-label={`Remover ${item.name}`}
            title="Remover item"
          >
            <Trash2 size={16} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </article>
  );
}