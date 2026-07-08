import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import { environment } from '../../../environments/environment';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-publications',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-publications.html',
  styleUrls: ['./admin-publications.css']
})
export class AdminPublications implements OnInit, AfterViewInit {
  publications: any[] = [];
  publicationTypes: any[] = [];
  statuses: any[] = [];
  portees: any[] = [];
  searchTerm: string = '';
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  publicationForm: FormGroup;
  editingId: number | null = null;
  isSubmitting = false;
  modalTitle = '';

  coverImageFile: File | null = null;
  coverImagePreview: string | null = null;
  additionalImages: File[] = [];
  additionalImagePreviews: { name: string; file: File }[] = [];

  private modal: any;

  constructor(
    private apiService: ApiService,
    private auth: Auth,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.publicationForm = this.fb.group({
      titre: ['', Validators.required],
      description: ['', Validators.required],
      type_publication_id: ['', Validators.required],
      status_id: ['', Validators.required],
      portee_id: ['', Validators.required],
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
    this.loadData();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('publicationModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadData(): void {
    this.loading = true;
    this.apiService.getAllPublications().subscribe({
     next: (data) => {
        console.log('Données API brutes :', data);
        let publicationsArray: any[] = [];
        if (Array.isArray(data)) {
          publicationsArray = data;
        } else if (data && Array.isArray(data.publication)) {
          publicationsArray = data.publication;
        } else if (data && Array.isArray(data.publications)) {
          publicationsArray = data.publications;
        } else {
          console.error('Format inattendu', data);
        }
        this.publications = publicationsArray;
        console.log('publications est un tableau ?', Array.isArray(this.publications));
        console.log('publications contenu :', this.publications);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des publications.';
        this.loading = false;
      }
    });

    this.apiService.getPublicationTypes().subscribe({
      next: (data) => this.publicationTypes = data.types || data,
      error: (err) => console.error(err)
    });
    this.apiService.getStatuses().subscribe({
  next: (data) => {
    this.statuses = Array.isArray(data) ? data : (data.status || data.statuses || []);
     },
    error: (err) => console.error(err)
    });
    this.apiService.getPortees().subscribe({
      next: (data) => {
        this.portees = Array.isArray(data) ? data : (data.portee || data.portees || []);
      },
      error: (err) => console.error(err)
    });
  }

 get filteredPublications(): any[] {
  if (!Array.isArray(this.publications)) {
    console.warn('publications n’est pas un tableau !', this.publications);
    return [];
  }
  if (!this.searchTerm) return this.publications;
  const term = this.searchTerm.toLowerCase();
  return this.publications.filter(p => p.titre?.toLowerCase().includes(term));
}
  get titre() { return this.publicationForm.get('titre'); }
  get description() { return this.publicationForm.get('description'); }

  openCreateModal(): void {
    this.editingId = null;
    this.modalTitle = 'Nouvelle publication';
    this.publicationForm.reset();
    this.clearFiles();
    this.modal.show();
  }

  openEditModal(pub: any): void {
  this.editingId = pub.id;
  this.modalTitle = 'Modifier la publication';
  this.publicationForm.patchValue({
    titre: pub.titre,
    description: pub.description,
    type_publication_id: pub.type_publication_id?.id || pub.type_publication_id,
    status_id: pub.status_id?.id || pub.status_id,
    portee_id: pub.portee_id?.id || pub.portee_id,
  });
  // Préremplir l'aperçu de l'image existante
  if (pub.cover_image) {
    this.coverImagePreview = this.getImageUrl(pub.cover_image);
  } else {
    this.coverImagePreview = null;
  }
  // Réinitialiser les nouveaux fichiers
  this.coverImageFile = null;
  this.additionalImages = [];
  this.additionalImagePreviews = [];
  this.modal.show();
  }

  onCoverImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.coverImageFile = file;
      const reader = new FileReader();
      reader.onload = (e) => this.coverImagePreview = e.target?.result as string;
      reader.readAsDataURL(file);
    } else {
      this.coverImageFile = null;
      this.coverImagePreview = null;
    }
  }

  onAdditionalImagesSelected(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.additionalImages = files;
    this.additionalImagePreviews = files.map(f => ({ name: f.name, file: f }));
  }

  clearFiles(): void {
    this.coverImageFile = null;
    this.coverImagePreview = null;
    this.additionalImages = [];
    this.additionalImagePreviews = [];
  }

  onSubmit(): void {
    if (this.publicationForm.invalid) return;
      if (!this.coverImageFile && !this.coverImageFile) {
        this.errorMessage = 'L\'image de couverture est requise.';
        setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        return;
      }
    this.isSubmitting = true;
    const formData = new FormData();
    Object.entries(this.publicationForm.value).forEach(([key, value]) => {
      formData.append(key, value as string);
    });
    if (this.coverImageFile) {
      formData.append('cover_image', this.coverImageFile);
    }
    this.additionalImages.forEach(img => {
      formData.append('images[]', img);
    });

    const request = this.editingId
      ? this.apiService.updatePublication(this.editingId, formData)
      : this.apiService.createPublication(formData);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Publication mise à jour avec succès.'
          : 'Publication créée avec succès.';
        setTimeout(() => (this.successMessage = null), 3000);
        this.modal.hide();
        this.loadData();
        this.isSubmitting = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Une erreur est survenue.';
        setTimeout(() => (this.errorMessage = null), 5000);
        this.isSubmitting = false;
      }
    });
  }

  deletePublication(id: number): void {
    if (confirm('Supprimer cette publication ?')) {
      this.apiService.deletePublication(id).subscribe({
        next: () => {
          this.successMessage = 'Publication supprimée.';
          setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
          this.loadData();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
          setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        }
      });
    }
  }
  getImageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    // Enlever les slashes initiaux et le préfixe 'storage/'
    let cleanPath = path.replace(/^\/+/, ''); // supprime les slashes en début
    if (cleanPath.startsWith('storage/')) {
      cleanPath = cleanPath.substring(8);
    }
    return `${environment.storageUrl}/${cleanPath}`;
  }
}
