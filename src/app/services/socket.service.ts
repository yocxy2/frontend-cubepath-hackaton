import { Injectable, inject, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '@src/environments/environment';
import { MessageService } from 'primeng/api';
import { DataStoreService } from './data-store.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket!: Socket;
  private messageService = inject(MessageService);
  private dataStore = inject(DataStoreService);
  private authService = inject(AuthService);

  socketStatus = signal('Connecting...');

  initSocket() {
    this.socket = io(environment.socketUrl);

    this.socket.on('connect', () => {
      this.socketStatus.set('Connected');
      this.messageService.add({ severity: 'success', summary: 'System Realtime Online', detail: 'WebSocket connected.' });
    });

    this.socket.on('disconnect', () => {
      this.socketStatus.set('Disconnected');
      this.messageService.add({ severity: 'error', summary: 'Offline', detail: 'WebSocket connection lost.' });
    });

    this.socket.on('new-event', (data: any) => {
      const user = this.authService.currentUser();

      // Admins see everything. 
      // Users ONLY see it if it has been explicitly assigned to them (AI processed).
      if (user?.role === 'admin' || (data.assignee && data.assignee === user?._id)) {

        // If the event already exists in our store (e.g., it was updated from pending to processed)
        // we should replace it instead of adding a duplicate
        this.dataStore.events.update(curr => {
          const existsIndex = curr.findIndex(e => e._id === data._id);
          if (existsIndex > -1) {
            const newList = [...curr];
            newList[existsIndex] = data;
            return newList;
          }
          return [data, ...curr].slice(0, 50);
        });

        // Show toast notification only if it's a fresh/processed event for the user
        // or if admin is watching the raw stream.
        if (data.status === 'processed' || user?.role === 'admin') {
          this.messageService.add({ severity: 'info', summary: 'Incoming Event', detail: `Received from ${data.source}` });
        }
      }
    });

    this.socket.on('ticket-created', (data: any) => {
      const user = this.authService.currentUser();
      const assigneeId = typeof data.assignee === 'string' ? data.assignee : data.assignee?._id;
      const responsibleId = typeof data.responsible === 'string' ? data.responsible : data.responsible?._id;
      if (user?.role === 'admin' || assigneeId === user?._id || responsibleId === user?._id) {
        this.dataStore.tickets.update(curr => [data, ...curr]);
        this.messageService.add({ severity: 'warn', summary: 'New Ticket Orchestrated', detail: data.title });
      }
    });

    this.socket.on('ticket-updated', (data: any) => {
      const user = this.authService.currentUser();
      const assigneeId = typeof data.assignee === 'string' ? data.assignee : data.assignee?._id;
      const responsibleId = typeof data.responsible === 'string' ? data.responsible : data.responsible?._id;
      if (user?.role === 'admin' || assigneeId === user?._id || responsibleId === user?._id) {
        this.dataStore.tickets.update(curr => curr.map(t => (t._id === data._id ? data : t)));
        const currentTicket = this.dataStore.selectedTicket();
        if (currentTicket && currentTicket._id === data._id) {
          this.dataStore.selectedTicket.set(data);
        }
      }
    });

    this.socket.on('new-log', (data: any) => {
      const user = this.authService.currentUser();

      // Admins see everything.
      // Users ONLY see logs that are explicitly assigned to them.
      const logAssigneeId = typeof data.assignee === 'string' ? data.assignee : data.assignee?._id;
      if (user?.role === 'admin' || (logAssigneeId && logAssigneeId === user?._id)) {
        this.dataStore.logs.update(curr => [data, ...curr].slice(0, 50));
      }
    });

    this.socket.on('notification-sent', (data: any) => {
      const user = this.authService.currentUser();
      const belongsToUser = this.dataStore.tickets().some(t => t._id === data.ticketId);

      if (user?.role === 'admin' || belongsToUser) {
        this.messageService.add({ severity: 'success', summary: 'Notification Sent', detail: `${data.type} sent to ${data.recipient}` });

        const currentTicket = this.dataStore.selectedTicket();
        if (currentTicket && data.ticketId === currentTicket._id) {
          this.dataStore.selectedTicketNotifications.update(curr => [data, ...curr]);
        }
      }
    });

    this.socket.on('system-reset', () => {
      this.dataStore.events.set([]);
      this.dataStore.tickets.set([]);
      this.dataStore.logs.set([]);
      this.dataStore.selectedTicket.set(null);
      this.dataStore.selectedTicketNotifications.set([]);
      this.messageService.add({ severity: 'warn', summary: 'System Reset', detail: 'Database has been cleared for a new demo run.' });
    });
  }
}
