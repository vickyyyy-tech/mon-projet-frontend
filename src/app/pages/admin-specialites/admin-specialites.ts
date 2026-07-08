import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-specialites',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-specialites.html',
  styleUrls: ['./admin-specialites.css']
})
export class AdminSpecialites implements OnInit, AfterViewInit {
  specialites: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  specialiteForm: FormGroup;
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
    this.specialiteForm = this.fb.group({
      nom: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const user = this.auth.getUser();
    const isAdmin = user?.role?.some((r: any) => r.name === 'Administrateur');
    if (!isAdmin) {
      this.errorMessage = 'Accès refusé. Vous devez être administrateur.';
      return;
    }
    this.loadSpecialites();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('specialiteModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadSpecialites(): void {
    this.loading = true;
    this.apiService.getAllSpecialites().subscribe({
      next: (data) => {
        this.specialites = Array.isArray(data) ? data : (data.specialites || data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des spécialités.';
        this.loading = false;
      }
    });
  }

  get nom() { return this.specialiteForm.get('nom'); }

  openCreateModal(): void {
    this.editingId = null;
    this.modalTitle = 'Nouvelle spécialité';
    this.specialiteForm.reset();
    this.modal.show();
  }

  openEditModal(specialite: any): void {
    this.editingId = specialite.id;
    this.modalTitle = 'Modifier la spécialité';
    this.specialiteForm.patchValue({ nom: specialite.nom });
    this.modal.show();
  }

  onSubmit(): void {
    if (this.specialiteForm.invalid) return;

    this.isSubmitting = true;
    const data = { nom: this.specialiteForm.value.nom };

    const request = this.editingId
      ? this.apiService.updateSpecialite(this.editingId, data)
      : this.apiService.createSpecialite(data);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Spécialité mise à jour avec succès.'
          : 'Spécialité créée avec succès.';
        setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
        this.modal.hide();
        this.loadSpecialites();
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Une erreur est survenue.';
        setTimeout(() => {
          this.errorMessage = null;
          this.cdr.detectChanges();
        }, 5000);
        this.isSubmitting = false;
      }
    });
  }

  deleteSpecialite(id: number): void {
    if (confirm('Supprimer cette spécialité ?')) {
      this.apiService.deleteSpecialite(id).subscribe({
        next: () => {
          this.successMessage = 'Spécialité supprimée.';
          setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
          this.loadSpecialites();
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
