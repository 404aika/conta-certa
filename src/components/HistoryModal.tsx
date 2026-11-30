import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { ShoppingSession } from '../types/shopping';
import { calculateCartTotal, formatCurrency } from '../utils/currency';

interface HistoryModalProps {
  isOpen: boolean;
  sessions: ShoppingSession[];
  onClose: () => void;
  onDeleteSession: (id: string) => void;
}

export function HistoryModal({
  isOpen,
  sessions,
  onClose,
  onDeleteSession,
}: HistoryModalProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="drawer-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="drawer-header">
          <h2 id="history-title" className="drawer-title">
            Histórico de Compras
          </h2>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Fechar histórico"
          >
            <X size={18} strokeWidth={2} />
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="empty-receipt" style={{ marginTop: '16px', minHeight: '180px' }}>
            <p>Nenhuma compra salva ainda</p>
            <span>
              Ao finalizar uma compra no caixa, o recibo fica salvo aqui no seu aparelho.
            </span>
          </div>
        ) : (
          <div className="history-list">
            {sessions.map((session) => {
              const totalCents = calculateCartTotal(session.items);
              const dateLabel = new Date(
                session.finishedAt || session.createdAt
              ).toLocaleDateString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              const isExpanded = expandedId === session.id;

              return (
                <article key={session.id} className="history-card">
                  <div className="history-card-top">
                    <div>
                      <h3 className="history-market">{session.marketName}</h3>
                      <span className="history-date mono">{dateLabel}</span>
                    </div>
                    <strong className="history-total mono">{formatCurrency(totalCents)}</strong>
                  </div>

                  {isExpanded && (
                    <div className="history-items-preview">
                      {session.items.map((item) => (
                        <div
                          key={item.id}
                          style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}
                        >
                          <span>{item.name}</span>
                          <span className="mono">{formatCurrency(item.subtotalCents)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="history-card-footer">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : session.id)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--color-primary)',
                        fontWeight: 600,
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      {isExpanded
                        ? 'Ocultar itens'
                        : `Ver ${session.items.length} ${session.items.length === 1 ? 'item' : 'itens'}`}
                    </button>

                    <button
                      type="button"
                      className="delete-item-btn"
                      onClick={() => onDeleteSession(session.id)}
                      aria-label="Excluir registro do histórico"
                      title="Excluir registro"
                    >
                      <Trash2 size={15} strokeWidth={1.75} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}