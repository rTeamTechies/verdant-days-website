import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap, catchError, of } from 'rxjs';
import { CatalogProduct, PromoState } from '../models';

interface ApiBody<T> {
  message: string;
  data: T;
  status: number;
}

const FALLBACK: CatalogProduct[] = [
  { id: 1, oilType: 'GROUNDNUT', size: 'ML_500', displayName: 'Groundnut Oil 500ml', mrp: 175 },
  { id: 2, oilType: 'GROUNDNUT', size: 'L_1', displayName: 'Groundnut Oil 1L', mrp: 325 },
  { id: 3, oilType: 'SESAME', size: 'ML_500', displayName: 'Sesame (Gingely) Oil 500ml', mrp: 240 },
  { id: 4, oilType: 'SESAME', size: 'L_1', displayName: 'Sesame (Gingely) Oil 1L', mrp: 450 },
  { id: 5, oilType: 'COCONUT', size: 'ML_500', displayName: 'Coconut Oil 500ml', mrp: 270 },
  { id: 6, oilType: 'COCONUT', size: 'L_1', displayName: 'Coconut Oil 1L', mrp: 510 },
];

@Injectable({ providedIn: 'root' })
export class CatalogService {
  readonly products = signal<CatalogProduct[]>([]);
  readonly loading = signal(true);
  readonly usingFallback = signal(false);
  readonly baseUrl = this.resolveBase();

  constructor(private http: HttpClient) {
    this.refresh();
  }

  refresh() {
    this.loading.set(true);
    this.http.get<ApiBody<CatalogProduct[]>>(`${this.baseUrl}/catalog`).pipe(
      map(res => res.data || []),
      tap(list => {
        this.products.set(list.length ? list : FALLBACK);
        this.usingFallback.set(!list.length);
        this.loading.set(false);
      }),
      catchError(() => {
        this.products.set(FALLBACK);
        this.usingFallback.set(true);
        this.loading.set(false);
        return of(FALLBACK);
      })
    ).subscribe();
  }

  validatePromo(code: string) {
    return this.http.post<ApiBody<PromoState & { valid: boolean }>>(`${this.baseUrl}/promo/validate`, { code }).pipe(
      map(res => res.data)
    );
  }

  checkout(body: Record<string, unknown>) {
    return this.http.post<ApiBody<{
      orderId: number;
      orderNumber: string;
      totalAmount: number;
      deliveryDate: string;
      fulfillmentType: string;
      apartmentName?: string;
      message: string;
    }>>(`${this.baseUrl}/checkout`, body).pipe(map(res => res.data));
  }

  private resolveBase(): string {
    if (typeof window === 'undefined') return '/api/public';
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return '/api/public';
    return `http://${host}:8086/api/public`;
  }
}
