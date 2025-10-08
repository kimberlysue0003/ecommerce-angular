import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-ai-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-search-bar.component.html',
  styleUrls: ['./ai-search-bar.component.css']
})
export class AiSearchBarComponent {
  @Output() search = new EventEmitter<string>();

  searchQuery = '';

  onSearch() {
    this.search.emit(this.searchQuery);
  }
}