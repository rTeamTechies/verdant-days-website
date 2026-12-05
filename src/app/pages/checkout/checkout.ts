import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../services/cart';
import { CatalogService } from '../../services/catalog';
import { sizeLabel } from '../../models';

@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss',
})
export class Checkout {
  readonly cart = inject(CartService);
  private readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  readonly sizeLabel = sizeLabel;

  name = '';
  phone = '';
  email = '';
  promoCode = this.cart.promo()?.code ?? '';
  flatNumber = '';
  address = '';
  city = 'Chennai';
  pincode = '';
  paymentType = 'UPI';
  notes = '';
  promoError = signal('');
  promoBusy = signal(false);
  submitError = signal('');
  submitting = signal(false);

  applyCode() {
    const code = this.promoCode.trim();
    if (!code) {
      this.cart.clearPromo();
      this.promoError.set('');
      return;
    }
    this.promoBusy.set(true);
    this.promoError.set('');
    this.catalog.validatePromo(code).subscribe({
      next: (res) => {
        this.promoBusy.set(false);
        if (!res.valid) {
          this.cart.clearPromo();
          this.promoError.set(res.message || 'Code not active');
          return;
        }
        this.cart.applyPromo({
          code: code.toUpperCase(),
          apartmentName: res.apartmentName,
          deliveryDate: res.deliveryDate,
          message: res.message,
          prices: res.prices,
        });
      },
      error: () => {
        this.promoBusy.set(false);
        this.promoError.set('Could not check the code right now.');
      }
    });
  }

  clearCode() {
    this.promoCode = '';
    this.promoError.set('');
    this.cart.clearPromo();
  }

  placeOrder() {
    if (!this.cart.lines().length) return;
    this.submitError.set('');
    this.submitting.set(true);
    const promo = this.cart.promo();
    const body: Record<string, unknown> = {
      name: this.name.trim(),
      phoneNumber: this.phone.trim(),
      email: this.email.trim() || null,
      paymentType: this.paymentType,
      notes: this.notes.trim() || null,
      items: this.cart.lines().map(l => ({ productId: l.productId, quantity: l.qty })),
    };
    if (promo) {
      body['promoCode'] = promo.code;
      body['flatNumber'] = this.flatNumber.trim();
    } else {
      body['address'] = this.address.trim();
      body['city'] = this.city.trim();
      body['pincode'] = this.pincode.trim();
    }
    this.catalog.checkout(body).subscribe({
      next: (res) => {
        sessionStorage.setItem('vd-last-order', JSON.stringify(res));
        this.cart.clear();
        this.submitting.set(false);
        this.router.navigate(['/order', res.orderNumber]);
      },
      error: (err) => {
        this.submitting.set(false);
                this.submitError.set('Could not place the order. Please try again.');
      }
    });
  }
}
