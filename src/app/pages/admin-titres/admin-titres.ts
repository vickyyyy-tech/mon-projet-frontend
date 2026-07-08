import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-titres',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-titres.html',
  styleUrls: ['./admin-titres.css']
})
export class AdminTitres implements OnInit, AfterViewInit {
  titres: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  titreForm: FormGroup;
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
    this.titreForm = this.fb.group({
      nom: ['', Validators.required]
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
    this.loadTitres();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('titreModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadTitres(): void {
    this.loading = true;
    this.apiService.getAllTitres().subscribe({
      next: (data) => {
        // La réponse peut être un tableau direct ou { titres: [...] }
        this.titres = Array.isArray(data) ? data : (data.titres || data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des titres.';
        this.loading = false;
      }
    });
  }

  get nom() { return this.titreForm.get('nom'); }

  openCreateModal(): void {
    this.editingId = null;
    this.modalTitle = 'Nouveau titre';
    this.titreForm.reset();
    this.modal.show();
  }

  openEditModal(titre: any): void {
    this.editingId = titre.id;
    this.modalTitle = 'Modifier le titre';
    this.titreForm.patchValue({ nom: titre.nom });
    this.modal.show();
  }

  onSubmit(): void {
    if (this.titreForm.invalid) return;

    this.isSubmitting = true;
    const data = { nom: this.titreForm.value.nom };

    const request = this.editingId
      ? this.apiService.updateTitre(this.editingId, data)
      : this.apiService.createTitre(data);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Titre mis à jour avec succès.'
          : 'Titre créé avec succès.';
        setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
        this.modal.hide();
        this.loadTitres();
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

  deleteTitre(id: number): void {
    if (confirm('Supprimer ce titre ?')) {
      this.apiService.deleteTitre(id).subscribe({
        next: () => {
          this.successMessage = 'Titre supprimé.';
          setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
          this.loadTitres();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
          setTimeout(() => {
          this.successMessage = null;
          this.cdr.detectChanges();
        }, 3000);
        }
      });
    }
  }
}
