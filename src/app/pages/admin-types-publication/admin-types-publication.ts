import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-types-publication',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-types-publication.html',
  styleUrls: ['./admin-types-publication.css']
})
export class AdminTypesPublication implements OnInit, AfterViewInit {
  typesPublication: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  form: FormGroup;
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
    this.form = this.fb.group({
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
    this.loadData();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('typeModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadData(): void {
    this.loading = true;
    this.apiService.getAllTypesPublication().subscribe({
      next: (data) => {
        this.typesPublication = Array.isArray(data) ? data : (data.types || data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des types de publication.';
        this.loading = false;
      }
    });
  }

  get nom() { return this.form.get('nom'); }

  openCreateModal(): void {
    this.editingId = null;
    this.modalTitle = 'Nouveau type de publication';
    this.form.reset();
    this.modal.show();
  }

  openEditModal(item: any): void {
    this.editingId = item.id;
    this.modalTitle = 'Modifier le type de publication';
    this.form.patchValue({ nom: item.nom });
    this.modal.show();
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.isSubmitting = true;
    const data = { nom: this.form.value.nom };

    const request = this.editingId
      ? this.apiService.updateTypePublication(this.editingId, data)
      : this.apiService.createTypePublication(data);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Type de publication mis à jour.'
          : 'Type de publication créé.';
        setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
        this.modal.hide();
        this.loadData();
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

  deleteItem(id: number): void {
    if (confirm('Supprimer ce type de publication ?')) {
      this.apiService.deleteTypePublication(id).subscribe({
        next: () => {
          this.successMessage = 'Type de publication supprimé.';
          setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
          this.loadData();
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
