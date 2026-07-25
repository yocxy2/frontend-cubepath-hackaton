import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class DataStoreService {
  tickets = signal<any[]>([]);
  events = signal<any[]>([]);
  logs = signal<any[]>([]);

  // Selected Ticket State
  selectedTicket = signal<any>(null);
  selectedTicketNotifications = signal<any[]>([]);
  displayDialog = signal(false);
  aiChatHistory = signal<any[]>([]);

  logFilterTicketId = signal<string | null>(null);
  logFilterCorrelationId = signal<string | null>(null);

  constructor() { }
}
