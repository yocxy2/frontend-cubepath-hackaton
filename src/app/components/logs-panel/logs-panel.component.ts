import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TimelineModule } from 'primeng/timeline';
import { DataStoreService } from '@src/app/services/data-store.service';
import { AuthService } from '@src/app/services/auth.service';

@Component({
  selector: 'app-logs-panel',
  standalone: true,
  imports: [CommonModule, TimelineModule],
  templateUrl: './logs-panel.component.html',
  styleUrl: './logs-panel.component.scss'
})
export class LogsPanelComponent {
  dataStore = inject(DataStoreService);
  authService = inject(AuthService);
  
  // Computed property to automatically filter logs if a filter is active
  logs = computed(() => {
    const allLogs = this.dataStore.logs();
    const filterTicketId = this.dataStore.logFilterTicketId();
    const filterCorrelationId = this.dataStore.logFilterCorrelationId();
    
    if (filterCorrelationId) {
      return allLogs.filter(log => String(log?.metadata?.correlationId) === filterCorrelationId);
    }

    if (filterTicketId) {
      return allLogs.filter(log => String(log?.entityId) === filterTicketId || String(log?.metadata?.ticketId) === filterTicketId);
    }
    
    return allLogs;
  });

  clearFilter() {
    this.dataStore.logFilterTicketId.set(null);
    this.dataStore.logFilterCorrelationId.set(null);
  }
}
