import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ApiService } from '@src/app/services/api.service';
import { SocketService } from '@src/app/services/socket.service';
import { AuthService } from '@src/app/services/auth.service';
import { ConfirmationService } from 'primeng/api';

@Component({
  selector: 'app-top-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonModule, DialogModule],
  templateUrl: './top-nav.component.html'
})
export class TopNavComponent implements OnInit {
  private apiService = inject(ApiService);
  private confirmationService = inject(ConfirmationService);
  socketService = inject(SocketService);
  authService = inject(AuthService);

  socketStatus = this.socketService.socketStatus;
  simulateDemoDialogVisible = false;

  ngOnInit() {
    this.simulateDemoDialogVisible = true;
  }

  resetDatabase() {
    this.confirmationService.confirm({
      header: 'Reset Demo Data',
      message: 'Are you sure you want to reset all data for the demo? Users will be preserved.',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Yes',
      rejectLabel: 'No',
      acceptIcon: 'none',
      rejectIcon: 'none',
      defaultFocus: 'none',
      accept: () => {
        this.apiService.resetDatabase().subscribe();
      }
    });
  }
}
