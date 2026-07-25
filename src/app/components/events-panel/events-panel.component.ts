import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BadgeModule } from 'primeng/badge';
import { TagModule } from 'primeng/tag';
import { DataStoreService } from '@src/app/services/data-store.service';

@Component({
  selector: 'app-events-panel',
  standalone: true,
  imports: [CommonModule, BadgeModule, TagModule],
  templateUrl: './events-panel.component.html'
})
export class EventsPanelComponent {
  dataStore = inject(DataStoreService);
  events = this.dataStore.events;

  getSeverity(priority: string) {
    switch (priority?.toLowerCase()) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'success';
    }
  }
}
