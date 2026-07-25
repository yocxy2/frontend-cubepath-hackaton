import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

// Components
import { TopNavComponent } from '@src/app/components/top-nav/top-nav.component';
import { TicketDialogComponent } from '@src/app/components/ticket-dialog/ticket-dialog.component';

// Services
import { ApiService } from '@src/app/services/api.service';
import { SocketService } from '@src/app/services/socket.service';
import { DataStoreService } from '@src/app/services/data-store.service';
import { AuthService } from '@src/app/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, ConfirmDialogModule, TopNavComponent, TicketDialogComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent implements OnInit {
  private apiService = inject(ApiService);
  private socketService = inject(SocketService);
  private dataStore = inject(DataStoreService);
  private authService = inject(AuthService);

  ngOnInit() {
    this.socketService.initSocket();
    this.fetchInitialData();
  }

  fetchInitialData() {
    this.apiService.getTickets().subscribe((res: any) => this.dataStore.tickets.set(res));
    this.apiService.getEvents().subscribe((res: any) => this.dataStore.events.set(res));
    this.apiService.getLogs().subscribe((res: any) => this.dataStore.logs.set(res));
  }
}
