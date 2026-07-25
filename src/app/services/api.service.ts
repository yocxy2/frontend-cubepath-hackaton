import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getTickets() {
    return this.http.get<any[]>(`${this.apiUrl}/tickets`);
  }

  getEvents() {
    return this.http.get<any[]>(`${this.apiUrl}/events`);
  }

  getLogs() {
    return this.http.get<any[]>(`${this.apiUrl}/logs`);
  }

  getNotificationsByTicket(ticketId: string) {
    return this.http.get<any[]>(`${this.apiUrl}/notifications/ticket/${ticketId}`);
  }

  respondToTicket(ticketId: string, payload: { message: string; subject?: string }) {
    return this.http.post<any>(`${this.apiUrl}/tickets/${ticketId}/respond`, payload);
  }

  simulateEvents() {
    return this.http.post(`${this.apiUrl}/simulate`, {});
  }

  resetDatabase() {
    return this.http.post(`${this.apiUrl}/simulate/reset`, {});
  }
}
