import { Component, effect, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { BadgeModule } from 'primeng/badge';
import { TimelineModule } from 'primeng/timeline';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { TabViewModule } from 'primeng/tabview';
import { DataStoreService } from '@src/app/services/data-store.service';
import { ApiService } from '@src/app/services/api.service';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-ticket-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, DialogModule, BadgeModule, TimelineModule, InputTextModule, InputTextareaModule, ButtonModule, TabViewModule],
  templateUrl: './ticket-dialog.component.html'
})
export class TicketDialogComponent {
  dataStore = inject(DataStoreService);
  apiService = inject(ApiService);
  messageService = inject(MessageService);

  displayDialog = this.dataStore.displayDialog;
  selectedTicket = this.dataStore.selectedTicket;
  selectedTicketNotifications = this.dataStore.selectedTicketNotifications;

  hasHumanResponse = computed(() => {
    const t = this.selectedTicket();
    return t ? !!t.humanResponse : false;
  });

  replySubject = '';
  replyMessage = '';
  sendingReply = signal(false);
  activeTabIndex = 0;

  private lastTicketId: string | null = null;

  constructor() {
    effect(() => {
      const ticket = this.selectedTicket();
      const ticketId = ticket?._id ?? null;
      if (ticketId && ticketId !== this.lastTicketId) {
        this.lastTicketId = ticketId;
        this.replySubject = this.buildProfessionalSubject(ticketId);
        this.replyMessage = '';
        this.sendingReply.set(false);
        this.activeTabIndex = 0;
      }
    }, { allowSignalWrites: true });
  }

  onHide() {
    this.dataStore.displayDialog.set(false);
  }

  sendReply() {
    const ticket = this.selectedTicket();
    if (!ticket?._id) return;

    const message = this.replyMessage.trim();
    const subject = this.replySubject.trim();
    if (!message) return;

    this.sendingReply.set(true);
    this.apiService.respondToTicket(ticket._id, { message, subject: subject || undefined }).subscribe({
      next: (res) => {
        const updatedTicket = res?.ticket;
        if (updatedTicket?._id) {
          this.dataStore.selectedTicket.set(updatedTicket);
          this.dataStore.tickets.update(curr => curr.map(t => (t._id === updatedTicket._id ? updatedTicket : t)));
        }
        this.replyMessage = '';
        if (ticket?._id) this.replySubject = this.buildProfessionalSubject(ticket._id);
        this.sendingReply.set(false);
        this.messageService.add({ severity: 'success', summary: 'Enviado', detail: 'Respuesta enviada al cliente por correo.' });
      },
      error: (err) => {
        const detail = err?.error?.error || 'No se pudo enviar la respuesta.';
        this.sendingReply.set(false);
        this.messageService.add({ severity: 'error', summary: 'Error', detail });
      }
    });
  }

  getSeverity(priority: string) {
    switch (priority?.toLowerCase()) {
      case 'high': return 'danger';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'success';
    }
  }

  generateClientReply() {
    const ticket = this.selectedTicket();
    if (!ticket?._id) return;

    this.replyMessage = this.buildClientFacingMessage(ticket);
    this.messageService.add({ severity: 'success', summary: 'Listo', detail: 'Se generó una respuesta breve para el cliente.' });
  }

  private buildProfessionalSubject(ticketId: string) {
    const shortId = ticketId.slice(-6);
    return `Confirmación de resolución de tu solicitud (Ticket #${shortId})`;
  }

  private buildClientFacingMessage(ticket: any) {
    const title = String(ticket?.title ?? '').trim();
    const safeTitle = title ? ` sobre “${title}”` : '';

    return `Hola,\n\nQueremos confirmarte que tu solicitud${safeTitle} ya fue atendida y el caso ha quedado resuelto.\nSi notas cualquier comportamiento inusual o requieres apoyo adicional, por favor responde a este correo y con gusto te ayudamos.\n\nGracias por tu paciencia.\n\nSaludos cordiales.`;
  }
}
