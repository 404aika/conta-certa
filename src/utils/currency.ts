import type { CalculationMode } from '../types/shopping';

/**
 * Converte um valor inteiro em centavos para o formato de moeda brasileira (ex: 1490 -> "R$ 14,90")
 */
export function formatCurrency(cents: number): string {
  const safeCents = Number.isFinite(cents) ? cents : 0;
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(safeCents / 100);
}

/**
 * Calcula o subtotal exato de um item em centavos de acordo com o modo escolhido
 */
export function calculateItemSubtotal(params: {
  mode: CalculationMode;
  unitPriceCents: number;
  quantity: number;
  weightKg?: number;
  promoBuy?: number;
  promoPay?: number;
}): number {
  const { mode, unitPriceCents, quantity, weightKg = 0, promoBuy = 1, promoPay = 1 } = params;

  if (unitPriceCents <= 0) return 0;

  if (mode === 'weight') {
    // Multiplica o preço do quilo (em centavos) pelo peso e arredonda para o centavo mais próximo
    return Math.round(unitPriceCents * Math.max(0, weightKg));
  }

  if (mode === 'promo' && promoBuy > 1 && promoPay >= 1 && promoPay < promoBuy) {
    // Exemplo: Leve 3, Pague 2 com 7 itens no carrinho:
    // 2 pacotes completos (6 itens -> paga 4) + 1 item avulso (paga 1) = paga 5 unidades
    const safeQty = Math.max(0, Math.floor(quantity));
    const completeBundles = Math.floor(safeQty / promoBuy);
    const remainingItems = safeQty % promoBuy;
    const paidUnits = completeBundles * promoPay + remainingItems;
    return paidUnits * unitPriceCents;
  }

  // Modo padrão ('unit'): quantidade inteira multiplicada pelo preço unitário
  return Math.max(0, Math.floor(quantity)) * unitPriceCents;
}

/**
 * Soma todos os subtotais da lista de itens do carrinho
 */
export function calculateCartTotal(items: { subtotalCents: number }[]): number {
  return items.reduce((total, item) => total + item.subtotalCents, 0);
}