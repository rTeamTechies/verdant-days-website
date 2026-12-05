import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../services/catalog';
import { CartService } from '../../services/cart';
import { OilBottle } from '../../shared/oil-bottle/oil-bottle';
import { CatalogProduct, OIL_COPY, sizeLabel } from '../../models';

@Component({
  selector: 'app-home',
  imports: [CurrencyPipe, RouterLink, OilBottle],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private readonly catalog = inject(CatalogService);
  readonly cart = inject(CartService);
  readonly oils = ['GROUNDNUT', 'SESAME', 'COCONUT'] as const;
  readonly copy = OIL_COPY;
  readonly sizeLabel = sizeLabel;
  readonly selected = signal<Record<string, string>>({
    GROUNDNUT: 'L_1',
    SESAME: 'L_1',
    COCONUT: 'L_1',
  });

  readonly grouped = computed(() => {
    const products = this.catalog.products();
    return this.oils.map(oilType => ({
      oilType,
      variants: products.filter(p => p.oilType === oilType),
    })).filter(g => g.variants.length);
  });

  variant(oilType: string, size: string): CatalogProduct | undefined {
    return this.catalog.products().find(p => p.oilType === oilType && p.size === size);
  }

  current(oilType: string): CatalogProduct | undefined {
    const size = this.selected()[oilType];
    return this.variant(oilType, size) ?? this.catalog.products().find(p => p.oilType === oilType);
  }

  pick(oilType: string, size: string) {
    this.selected.update(s => ({ ...s, [oilType]: size }));
  }

  add(oilType: string) {
    const product = this.current(oilType);
    if (product) this.cart.add(product);
  }

  price(product: CatalogProduct): number {
    const line = { ...product, productId: product.id, qty: 1, mrp: Number(product.mrp) };
    return this.cart.unitPrice(line);
  }
}
