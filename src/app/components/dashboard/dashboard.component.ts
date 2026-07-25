import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EventsPanelComponent } from '@src/app/components/events-panel/events-panel.component';
import { TicketsPanelComponent } from '@src/app/components/tickets-panel/tickets-panel.component';
import { LogsPanelComponent } from '@src/app/components/logs-panel/logs-panel.component';
import { AuthService } from '@src/app/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    EventsPanelComponent,
    TicketsPanelComponent,
    LogsPanelComponent
  ],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {
  authService = inject(AuthService);
}
