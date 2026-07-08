import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-contacts',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-contacts.html',
  styleUrls: ['./admin-contacts.css']
})
export class AdminContacts implements OnInit, AfterViewInit {
  contacts: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  contactForm: FormGroup;
  editingId: number | null = null;
  isSubmitting = false;
  modalTitle = '';

  private modal: any;

  constructor(
    private apiService: ApiService,
    private auth: Auth,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.contactForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.required],
      adresse: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Vérifier admin
    const user = this.auth.getUser();
    const isAdmin = user?.role?.some((r: any) => r.name === 'Administrateur');
    if (!isAdmin) {
      this.errorMessage = 'Accès refusé. Vous devez être administrateur.';
      return;
    }
    this.loadContacts();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('contactModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadContacts(): void {
    this.loading = true;
    this.apiService.getContacts().subscribe({
      next: (data) => {
        // La réponse peut être un tableau direct ou { contacts: [...] }
        this.contacts = Array.isArray(data) ? data : (data.contacts || data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des contacts.';
        this.loading = false;
      }
    });
  }

  get email() { return this.contactForm.get('email'); }
  get telephone() { return this.contactForm.get('telephone'); }
  get adresse() { return this.contactForm.get('adresse'); }

  openCreateModal(): void {
    this.editingId = null;
    this.modalTitle = 'Nouveau contact';
    this.contactForm.reset();
    this.modal.show();
  }

  openEditModal(contact: any): void {
    this.editingId = contact.id;
    this.modalTitle = 'Modifier le contact';
    this.contactForm.patchValue({
      email: contact.email,
      telephone: contact.telephone,
      adresse: contact.adresse
    });
    this.modal.show();
  }

  onSubmit(): void {
    if (this.contactForm.invalid) return;

    this.isSubmitting = true;
    const data = this.contactForm.value;

    const request = this.editingId
      ? this.apiService.updateContact(this.editingId, data)
      : this.apiService.createContact(data);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Contact mis à jour avec succès.'
          : 'Contact créé avec succès.';
        setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
        this.modal.hide();
        this.loadContacts();
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Une erreur est survenue.';
        setTimeout(() => {
          this.errorMessage = null;
          this.cdr.detectChanges();
        }, 3000);
        this.isSubmitting = false;
      }
    });
  }

  deleteContact(id: number): void {
    if (confirm('Supprimer ce contact ?')) {
      this.apiService.deleteContact(id).subscribe({
        next: () => {
          this.successMessage = 'Contact supprimé.';
          setTimeout(() => {
            this.successMessage = null;
            this.cdr.detectChanges();
          }, 3000);
          this.loadContacts();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
           setTimeout(() => {
            this.errorMessage = null;
            this.cdr.detectChanges();
          }, 3000);
        }
      });
    }
  }
}
