import { Camera, Keyboard } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface BottomActionBarProps {
  totalCents: number;
  itemCount: number;
  onOpenCamera: () => void;
  onOpenManualInput: () => void;
}

export function BottomActionBar({
  totalCents,
  itemCount,
  onOpenCamera,
  onOpenManualInput,
}: BottomActionBarProps) {
  return (
    <footer className="bottom-action-bar">
      <div className="total-display">
        <div>
          <span className="total-label">TOTAL ACUMULADO</span>
          <span className="item-count">
            {itemCount} {itemCount === 1 ? 'item no carrinho' : 'itens no carrinho'}
          </span>
        </div>
        <strong className="total-amount mono">{formatCurrency(totalCents)}</strong>
      </div>

      <div className="action-buttons-grid">
        <button type="button" className="btn-primary-scan" onClick={onOpenCamera}>
          <Camera size={19} strokeWidth={2} />
          <span>Ler Etiqueta</span>
        </button>

        <button type="button" className="btn-secondary-manual" onClick={onOpenManualInput}>
          <Keyboard size={19} strokeWidth={1.75} />
          <span>Digitar Valor</span>
        </button>
      </div>
    </footer>
  );
}