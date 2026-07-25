import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DataStoreService } from '@src/app/services/data-store.service';
import { ApiService } from '@src/app/services/api.service';
import { AuthService } from '@src/app/services/auth.service';

@Component({
  selector: 'app-tickets-panel',
  standalone: true,
  imports: [CommonModule, TableModule, TagModule, ButtonModule],
  templateUrl: './tickets-panel.component.html'
})
export class TicketsPanelComponent {
  dataStore = inject(DataStoreService);
  apiService = inject(ApiService);
  authService = inject(AuthService);
  tickets = this.dataStore.tickets;

  openTicket(t: any) {
    this.dataStore.selectedTicket.set(t);

    // Clear first while loading
    this.dataStore.selectedTicketNotifications.set([]);

    // Fetch notifications from the backend
    this.apiService.getNotificationsByTicket(t._id).subscribe({
      next: (notifications) => {
        this.dataStore.selectedTicketNotifications.set(notifications);
      },
      error: (err) => console.error('Error fetching notifications:', err)
    });
    this.dataStore.displayDialog.set(true);
  }

  getSeverity(priority: string) {
    switch (priority?.toLowerCase()) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'success';
    }
  }

  getStatusSeverity(status: string) {
    switch (status?.toLowerCase()) {
      case 'open': return 'danger';
      case 'in-progress': return 'warning';
      case 'resolved': return 'success';
      case 'closed': return 'secondary';
      default: return 'info';
    }
  }

  filterLogs(t: any) {
    if (this.dataStore.logFilterTicketId() === t._id) {
      this.dataStore.logFilterTicketId.set(null);
      this.dataStore.logFilterCorrelationId.set(null);
    } else {
      this.dataStore.logFilterTicketId.set(t._id);
      this.dataStore.logFilterCorrelationId.set(t.correlationId ?? null);
    }
  }
}
