import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Chip {
  label: string;
  onClose: () => void;
}

@Component({
  selector: 'app-active-chips',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './active-chips.component.html',
  styleUrls: ['./active-chips.component.css']
})
export class ActiveChipsComponent {
  @Input() searchQuery = '';
  @Input() priceMin?: number;
  @Input() priceMax?: number;
  @Output() clearQuery = new EventEmitter<void>();
  @Output() clearPrice = new EventEmitter<void>();

  get chips(): Chip[] {
    const chips: Chip[] = [];

    if (this.searchQuery.trim()) {
      chips.push({
        label: `Search: ${this.searchQuery.trim()}`,
        onClose: () => this.clearQuery.emit()
      });
    }

    if (this.priceMin != null || this.priceMax != null) {
      const a = this.priceMin != null ? `$${this.priceMin}` : '';
      const b = this.priceMax != null ? `$${this.priceMax}` : '';
      chips.push({
        label: `Price: ${a}${a && b ? '-' : ''}${b}`,
        onClose: () => this.clearPrice.emit()
      });
    }

    return chips;
  }
}