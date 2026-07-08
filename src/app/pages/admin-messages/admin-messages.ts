import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-messages.html',
  styleUrls: ['./admin-messages.css']
})
export class AdminMessages implements OnInit, AfterViewInit {
  messages: any[] = [];
  searchTerm: string = '';
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  selectedMessage: any = null;
  private modal: any;

  constructor(
    private apiService: ApiService,
    private auth: Auth,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Vérifier admin
    const user = this.auth.getUser();
    const isAdmin = user?.role?.some((r: any) => r.name === 'Administrateur');
    if (!isAdmin) {
      this.errorMessage = 'Accès refusé. Vous devez être administrateur.';
      return;
    }
    this.loadMessages();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('messageModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadMessages(): void {
  this.loading = true;
  this.apiService.getMessages().subscribe({
    next: (data) => {
      console.log('Données API brutes :', data);
      // La réponse peut être un tableau direct, un objet { contacts: [...] } ou { messages: [...] }
      let messagesArray: any[] = [];
      if (Array.isArray(data)) {
        messagesArray = data;
      } else if (data && Array.isArray(data.contacts)) {
        messagesArray = data.contacts;
      } else if (data && Array.isArray(data.messages)) {
        messagesArray = data.messages;
      } else {
        console.warn('Format inattendu pour les messages', data);
      }
      this.messages = messagesArray;
      this.loading = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error(err);
      this.errorMessage = 'Erreur de chargement des messages.';
      this.loading = false;
    }
  });
}

  get filteredMessages(): any[] {
    if (!Array.isArray(this.messages)) return [];
    if (!this.searchTerm) return this.messages;
    const term = this.searchTerm.toLowerCase();
    return this.messages.filter(m =>
      m.nom?.toLowerCase().includes(term) ||
      m.email?.toLowerCase().includes(term) ||
      m.sujet?.toLowerCase().includes(term)
    );
  }

  openMessageModal(msg: any): void {
    this.selectedMessage = msg;
    this.modal?.show();
  }

  deleteMessage(id: number): void {
    if (confirm('Supprimer ce message ?')) {
      this.apiService.deleteMessage(id).subscribe({
        next: () => {
          this.successMessage = 'Message supprimé.';
          setTimeout(() => (this.successMessage = null), 3000);
          this.loadMessages();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
        }
      });
    }
  }
}
