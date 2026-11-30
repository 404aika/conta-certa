import { useState } from 'react';
import { Pencil, Check } from 'lucide-react';
import { formatCurrency } from '../utils/currency';

interface BudgetHeaderProps {
  totalCents: number;
  budgetCents: number | null;
  onUpdateBudget: (newBudgetCents: number | null) => void;
}

export function BudgetHeader({ totalCents, budgetCents, onUpdateBudget }: BudgetHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(
    budgetCents ? (budgetCents / 100).toFixed(2).replace('.', ',') : ''
  );

  const handleSave = () => {
    const normalized = inputValue.replace(/\./g, '').replace(',', '.').trim();
    const parsed = parseFloat(normalized);

    if (!normalized || isNaN(parsed) || parsed <= 0) {
      onUpdateBudget(null);
    } else {
      onUpdateBudget(Math.round(parsed * 100));
    }
    setIsEditing(false);
  };

  const percentage = budgetCents && budgetCents > 0 ? (totalCents / budgetCents) * 100 : 0;
  const clampedWidth = Math.min(100, Math.max(0, percentage));

  let statusColor = 'var(--color-primary)';
  if (percentage > 100) {
    statusColor = 'var(--color-danger)';
  } else if (percentage >= 85) {
    statusColor = 'var(--color-warning)';
  }

  const remainingCents = budgetCents !== null ? budgetCents - totalCents : null;

  return (
    <header className="cart-header">
      <div className="cart-header-top">
        <div>
          <span className="session-tag">COMPRA ATUAL</span>
          <h1 className="app-title">Conta Certa</h1>
        </div>

        {!isEditing ? (
          <button
            type="button"
            className="budget-pill"
            onClick={() => {
              setInputValue(budgetCents ? (budgetCents / 100).toFixed(2).replace('.', ',') : '');
              setIsEditing(true);
            }}
            title="Definir ou alterar limite de gastos"
          >
            <span>
              {budgetCents !== null ? `Limite: ${formatCurrency(budgetCents)}` : 'Definir limite'}
            </span>
            <Pencil size={13} strokeWidth={1.75} />
          </button>
        ) : (
          <div className="budget-edit-box">
            <span className="mono">R$</span>
            <input
              type="text"
              inputMode="decimal"
              placeholder="250,00"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              autoFocus
            />
            <button type="button" onClick={handleSave} aria-label="Salvar limite">
              <Check size={15} strokeWidth={2} />
            </button>
          </div>
        )}
      </div>

      {budgetCents !== null && remainingCents !== null && (
        <div className="budget-tracker">
          <div className="budget-bar-bg">
            <div
              className="budget-bar-fill"
              style={{ width: `${clampedWidth}%`, backgroundColor: statusColor }}
            />
          </div>
          <div className="budget-meta">
            <span>{Math.round(percentage)}% do limite</span>
            <span
              className="mono"
              style={{ color: remainingCents < 0 ? 'var(--color-danger)' : 'var(--text-secondary)' }}
            >
              {remainingCents >= 0
                ? `Restam ${formatCurrency(remainingCents)}`
                : `Excedeu ${formatCurrency(Math.abs(remainingCents))}`}
            </span>
          </div>
        </div>
      )}
    </header>
  );
}