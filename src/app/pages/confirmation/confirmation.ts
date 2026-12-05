import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CheckoutResult } from '../../models';

@Component({
  selector: 'app-confirmation',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './confirmation.html',
  styleUrl: './confirmation.scss',
})
export class Confirmation {
  readonly order: CheckoutResult | null = this.read();

  private read(): CheckoutResult | null {
    try {
      const raw = sessionStorage.getItem('vd-last-order');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
