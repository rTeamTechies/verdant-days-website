export interface CatalogProduct {
  id: number;
  oilType: 'GROUNDNUT' | 'SESAME' | 'COCONUT' | string;
  size: 'ML_500' | 'L_1' | string;
  displayName: string;
  mrp: number;
}

export interface PromoPrice {
  productId: number;
  displayName: string;
  mrp: number;
  apartmentPrice: number;
  youSave: number;
}

export interface PromoState {
  code: string;
  apartmentName: string;
  deliveryDate: string;
  message: string;
  prices: PromoPrice[];
}

export interface CartLine {
  productId: number;
  oilType: string;
  size: string;
  displayName: string;
  mrp: number;
  qty: number;
}

export interface CheckoutResult {
  orderId: number;
  orderNumber: string;
  totalAmount: number;
  deliveryDate: string;
  fulfillmentType: 'COURIER' | 'APARTMENT' | string;
  apartmentName?: string;
  message: string;
}

export const OIL_COPY: Record<string, { name: string; tamil: string; line: string; note: string }> = {
  GROUNDNUT: {
    name: 'Chekku Groundnut',
    tamil: 'கடலை எண்ணெய்',
    line: 'Golden, nutty, for everyday cooking.',
    note: 'The house oil. Mild enough for tadka, rich enough for roast.',
  },
  SESAME: {
    name: 'Chekku Sesame',
    tamil: 'நல்லெண்ணெய்',
    line: 'Gingely oil with a deep roast aroma.',
    note: 'For hair, for rasam, for the things that should smell like home.',
  },
  COCONUT: {
    name: 'Chekku Coconut',
    tamil: 'தேங்காய் எண்ணெய்',
    line: 'Fresh-pressed, clean and sweet.',
    note: 'Kitchen and skin. A short, honest coconut.',
  },
};

export function sizeLabel(size: string): string {
  return size === 'L_1' ? '1 L' : '500 ml';
}
