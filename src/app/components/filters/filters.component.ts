import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.css']
})
export class FiltersComponent {
  @Output() applyFilters = new EventEmitter<{ min?: number; max?: number }>();

  minPrice: number | null = null;
  maxPrice: number | null = null;

  apply() {
    const min = this.minPrice !== null && !isNaN(this.minPrice) ? this.minPrice : undefined;
    const max = this.maxPrice !== null && !isNaN(this.maxPrice) ? this.maxPrice : undefined;

    this.applyFilters.emit({ min, max });
  }

  clear() {
    this.minPrice = null;
    this.maxPrice = null;
    this.applyFilters.emit({ min: undefined, max: undefined });
  }
}