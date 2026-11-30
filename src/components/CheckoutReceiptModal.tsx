import { useState } from 'react';
import { X } from 'lucide-react';
import type { CartItem, ShoppingSession } from '../types/shopping';
import { formatCurrency } from '../utils/currency';

interface CheckoutReceiptModalProps {
  isOpen: boolean;
  items: CartItem[];
  totalCents: number;
  budgetCents: number | null;
  onClose: () => void;
  onConfirmFinish: (session: ShoppingSession) => void;
}

export function CheckoutReceiptModal({
  isOpen,
  items,
  totalCents,
  budgetCents,
  onClose,
  onConfirmFinish,
}: CheckoutReceiptModalProps) {
  const [marketName, setMarketName] = useState('');

  if (!isOpen) return null;

  const nowIso = new Date().toISOString();
  const formattedDate = new Date().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    const session: ShoppingSession = {
      id: crypto.randomUUID(),
      marketName: marketName.trim() || 'Supermercado',
      budgetCents,
      items,
      createdAt: nowIso,
      finishedAt: nowIso,
    };
    setMarketName('');
    onConfirmFinish(session);
  };

  const diffCents = budgetCents !== null ? budgetCents - totalCents : null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2 id="checkout-title" className="drawer-title">
            Conferência no Caixa
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Voltar ao carrinho"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        <form className="drawer-form" onSubmit={handleFinish}>
          <div className="field-group">
            <label htmlFor="market-name" className="field-label">
              Nome do Supermercado (opcional)
            </label>
            <input
              id="market-name"
              type="text"
              className="text-input"
              placeholder="Ex: Mercado Central"
              value={marketName}
              onChange={(e) => setMarketName(e.target.value)}
            />
          </div>

          <div className="receipt-paper">
            <div className="receipt-paper-header">
              <h3>{marketName.trim() || 'CUPOM DE CONFERÊNCIA'}</h3>
              <span className="mono">{formattedDate}</span>
            </div>

            <ul className="receipt-lines">
              {items.map((item) => (
                <li key={item.id} className="receipt-line-item">
                  <div>
                    <span className="receipt-line-title">{item.name}</span>
                    <span className="receipt-line-sub mono">
                      {item.mode === 'weight' && item.weightKg !== undefined
                        ? `${item.weightKg.toFixed(3).replace('.', ',')} kg × ${formatCurrency(item.unitPriceCents)}`
                        : `${item.quantity} un × ${formatCurrency(item.unitPriceCents)}`}
                    </span>
                  </div>
                  <strong className="mono">{formatCurrency(item.subtotalCents)}</strong>
                </li>
              ))}
            </ul>

            <div className="receipt-summary-block">
              <div className="receipt-summary-row">
                <span>Quantidade de itens</span>
                <span className="mono">{items.length}</span>
              </div>

              {budgetCents !== null && diffCents !== null && (
                <div className="receipt-summary-row">
                  <span>{diffCents >= 0 ? 'Saldo dentro do limite' : 'Acima do limite'}</span>
                  <span
                    className="mono"
                    style={{
                      color: diffCents >= 0 ? 'var(--color-primary)' : 'var(--color-danger)',
                      fontWeight: 600,
                    }}
                  >
                    {diffCents >= 0
                      ? `+ ${formatCurrency(diffCents)}`
                      : `- ${formatCurrency(Math.abs(diffCents))}`}
                  </span>
                </div>
              )}

              <div className="receipt-summary-total">
                <span>TOTAL A PAGAR</span>
                <span className="mono">{formatCurrency(totalCents)}</span>
              </div>
            </div>
          </div>

          <button type="submit" className="btn-confirm-item">
            Salvar no Histórico e Encerrar
          </button>
        </form>
      </div>
    </div>
  );
}