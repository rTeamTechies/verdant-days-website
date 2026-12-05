import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-oil-bottle',
  templateUrl: './oil-bottle.html',
  styleUrl: './oil-bottle.scss',
})
export class OilBottle {
  @Input() oilType = 'GROUNDNUT';
}
