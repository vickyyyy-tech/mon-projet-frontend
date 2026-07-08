import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import { environment } from '../../../environments/environment';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-partenaires',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-partenaires.html',
  styleUrls: ['./admin-partenaires.css']
})
export class AdminPartenaires implements OnInit, AfterViewInit {
  partenaires: any[] = [];
  searchTerm: string = '';
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  partenaireForm: FormGroup;
  editingId: number | null = null;
  isSubmitting = false;
  modalTitle = '';

  imageFile: File | null = null;
  imagePreview: string | null = null;

  private modal: any;

  constructor(
    private apiService: ApiService,
    private auth: Auth,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.partenaireForm = this.fb.group({
      nom: ['', Validators.required],
      description: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const user = this.auth.getUser();
    const isAdmin = user?.role?.some((r: any) => r.name === 'Administrateur');
    if (!isAdmin) {
      this.errorMessage = 'Accès refusé. Vous devez être administrateur.';
      return;
    }
    this.loadPartenaires();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('partenaireModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadPartenaires(): void {
    this.loading = true;
    this.apiService.getAllPartenaires().subscribe({
      next: (data) => {
        // La réponse peut être un tableau direct ou { partenaires: [...] }
        this.partenaires = Array.isArray(data) ? data : (data.partenaires || data);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des partenaires.';
        this.loading = false;
      }
    });
  }

  get filteredPartenaires(): any[] {
    if (!Array.isArray(this.partenaires)) return [];
    if (!this.searchTerm) return this.partenaires;
    const term = this.searchTerm.toLowerCase();
    return this.partenaires.filter(p => p.nom?.toLowerCase().includes(term));
  }

  get nom() { return this.partenaireForm.get('nom'); }
  get description() { return this.partenaireForm.get('description'); }

  openCreateModal(): void {
    this.editingId = null;
    this.modalTitle = 'Nouveau partenaire';
    this.partenaireForm.reset();
    this.imageFile = null;
    this.imagePreview = null;
    this.modal.show();
  }

  openEditModal(partenaire: any): void {
    this.editingId = partenaire.id;
    this.modalTitle = 'Modifier le partenaire';
    this.partenaireForm.patchValue({
      nom: partenaire.nom,
      description: partenaire.description
    });
    if (partenaire.photo) {
      this.imagePreview = this.getImageUrl(partenaire.photo);
    } else {
      this.imagePreview = null;
    }
    this.imageFile = null;
    this.modal.show();
  }

  onImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.imageFile = file;
      const reader = new FileReader();
      reader.onload = (e) => this.imagePreview = e.target?.result as string;
      reader.readAsDataURL(file);
    } else {
      this.imageFile = null;
      this.imagePreview = null;
    }
  }

  onSubmit(): void {
    if (this.partenaireForm.invalid) return;

    if (!this.editingId && !this.imageFile) {
    this.errorMessage = 'Une photo est requise.';
    setTimeout(() => (this.errorMessage = null), 5000);
    return;
  }
    this.isSubmitting = true;
    const formData = new FormData();
    formData.append('nom', this.partenaireForm.value.nom);
    formData.append('description', this.partenaireForm.value.description);
    if (this.imageFile) {
      formData.append('photo', this.imageFile);
    }

    const request = this.editingId
      ? this.apiService.updatePartenaire(this.editingId, formData)
      : this.apiService.createPartenaire(formData);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Partenaire mis à jour avec succès.'
          : 'Partenaire créé avec succès.';
        setTimeout(() =>{
          this.successMessage = null;
          this.cdr.detectChanges();
        },3000);
        this.modal.hide();
        this.loadPartenaires();
        this.isSubmitting = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Une erreur est survenue.';
        setTimeout(() => (this.errorMessage = null), 5000);
        this.isSubmitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  deletePartenaire(id: number): void {
    if (confirm('Supprimer ce partenaire ?')) {
      this.apiService.deletePartenaire(id).subscribe({
        next: () => {
          this.successMessage = 'Partenaire supprimé.';
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 3000);
          this.loadPartenaires();
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
          setTimeout(() => {
            this.errorMessage = '';
            this.cdr.detectChanges();
          }, 5000);
          this.cdr.detectChanges();
        }
      });
    }
  }

  getImageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    let cleanPath = path.replace(/^\/+/, '').replace(/^storage\//, '');
    return `${environment.storageUrl}/${cleanPath}`;
  }
}
