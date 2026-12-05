import { Routes } from '@angular/router';
import { ComingSoon } from './pages/coming-soon/coming-soon';
import { Home } from './pages/home/home';
import { Checkout } from './pages/checkout/checkout';
import { Confirmation } from './pages/confirmation/confirmation';
import { About } from './pages/about/about';

export const routes: Routes = [
  { path: '', component: ComingSoon },
  { path: 'shop', component: Home },
  { path: 'checkout', component: Checkout },
  { path: 'order/:orderNumber', component: Confirmation },
  { path: 'story', component: About },
  { path: '**', redirectTo: '' },
];
