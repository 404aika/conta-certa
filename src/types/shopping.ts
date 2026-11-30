export type CalculationMode = 'unit' | 'weight' | 'promo';

export interface CartItem {
  id: string;
  name: string;
  mode: CalculationMode;
  /** Preço unitário ou preço por quilo armazenado em centavos (ex: R$ 10,50 = 1050) */
  unitPriceCents: number;
  /** Quantidade de unidades (usado nos modos 'unit' e 'promo') */
  quantity: number;
  /** Peso em quilogramas (usado apenas no modo 'weight', ex: 0.450) */
  weightKg?: number;
  /** Quantidade levada na promoção (ex: 3 no "Leve 3, Pague 2") */
  promoBuy?: number;
  /** Quantidade paga na promoção (ex: 2 no "Leve 3, Pague 2") */
  promoPay?: number;
  /** Valor final calculado deste item em centavos */
  subtotalCents: number;
}

export interface ShoppingSession {
  id: string;
  marketName: string;
  /** Meta de orçamento opcional em centavos (null se a compra for livre) */
  budgetCents: number | null;
  items: CartItem[];
  createdAt: string;
  finishedAt?: string;
}
