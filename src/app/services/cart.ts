import { Injectable, computed, signal } from '@angular/core';
import { CartLine, CatalogProduct, PromoState } from '../models';

const CART_KEY = 'vd-cart';
const PROMO_KEY = 'vd-promo';

@Injectable({ providedIn: 'root' })
export class CartService {
  readonly lines = signal<CartLine[]>(this.readCart());
  readonly promo = signal<PromoState | null>(this.readPromo());
  readonly drawerOpen = signal(false);
  readonly addedPulse = signal(0);

  readonly count = computed(() => this.lines().reduce((n, l) => n + l.qty, 0));
  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + this.unitPrice(line) * line.qty, 0)
  );
  readonly savings = computed(() =>
    this.lines().reduce((sum, line) => sum + Math.max(line.mrp - this.unitPrice(line), 0) * line.qty, 0)
  );

  unitPrice(line: CartLine): number {
    const promo = this.promo();
    const match = promo?.prices.find(p => p.productId === line.productId);
    return match ? Number(match.apartmentPrice) : Number(line.mrp);
  }

  add(product: CatalogProduct, qty = 1) {
    this.lines.update(list => {
      const existing = list.find(l => l.productId === product.id);
      if (existing) {
        return list.map(l => l.productId === product.id ? { ...l, qty: l.qty + qty } : l);
      }
      return [...list, {
        productId: product.id,
        oilType: product.oilType,
        size: product.size,
        displayName: product.displayName,
        mrp: Number(product.mrp),
        qty,
      }];
    });
    this.persist();
    this.addedPulse.update(n => n + 1);
    this.drawerOpen.set(true);
  }

  setQty(productId: number, qty: number) {
    if (qty < 1) {
      this.remove(productId);
      return;
    }
    this.lines.update(list => list.map(l => l.productId === productId ? { ...l, qty } : l));
    this.persist();
  }

  remove(productId: number) {
    this.lines.update(list => list.filter(l => l.productId !== productId));
    this.persist();
  }

  clear() {
    this.lines.set([]);
    this.promo.set(null);
    this.persist();
  }

  applyPromo(promo: PromoState) {
    this.promo.set(promo);
    this.persist();
  }

  clearPromo() {
    this.promo.set(null);
    this.persist();
  }

  open() { this.drawerOpen.set(true); }
  close() { this.drawerOpen.set(false); }
  toggle() { this.drawerOpen.update(v => !v); }

  private persist() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(this.lines()));
      const promo = this.promo();
      if (promo) localStorage.setItem(PROMO_KEY, JSON.stringify(promo));
      else localStorage.removeItem(PROMO_KEY);
    } catch {
      /* ignore */
    }
  }

  private readCart(): CartLine[] {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  private readPromo(): PromoState | null {
    try {
      const raw = localStorage.getItem(PROMO_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
