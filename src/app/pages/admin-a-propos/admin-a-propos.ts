import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import { environment } from '../../../environments/environment';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-a-propos',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-a-propos.html',
  styleUrls: ['./admin-a-propos.css']
})
export class AdminAPropos implements OnInit, AfterViewInit {
  articles: any[] = [];
  types: any[] = [];
  searchTerm: string = '';
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  articleForm: FormGroup;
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
    this.articleForm = this.fb.group({
      titre: ['', Validators.required],
      description: ['', Validators.required],
      type_id: ['', Validators.required]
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
    const modalEl = document.getElementById('articleModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadData(): void {
    this.loading = true;

    // Charger les articles
    this.apiService.getAllAProposAdmin().subscribe({
      next: (data) => {
        console.log('Données API brutes :', data);
        // Maintenant data est un tableau direct
        this.articles = Array.isArray(data) ? data : [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des articles.';
        this.loading = false;
      }
    });

    // Charger les types d’articles
    this.apiService.getAProposTypes().subscribe({
      next: (data) => {
        console.log('Types reçus :', data);
        let typesArray: any[] = [];
        if (Array.isArray(data)) {
          typesArray = data;
        } else if (data && Array.isArray(data.types)) {
          typesArray = data.types;
        } else if (data && Array.isArray(data.data)) {
          typesArray = data.data;
        } else {
          console.error('Format inattendu pour types', data);
        }
        this.types = typesArray;
        setTimeout(() => this.cdr.detectChanges(), 0);
      },
      error: (err) => console.error(err)
    });
  }

  get filteredArticles(): any[] {
    if (!Array.isArray(this.articles)) {
      console.warn('articles n’est pas un tableau !', this.articles);
      return [];
    }
    if (!this.searchTerm) return this.articles;
    const term = this.searchTerm.toLowerCase();
    return this.articles.filter(a => a.titre?.toLowerCase().includes(term));
  }

  get titre() { return this.articleForm.get('titre'); }
  get description() { return this.articleForm.get('description'); }

  openCreateModal(): void {
    this.editingId = null;
    this.modalTitle = 'Nouvel article';
    this.articleForm.reset();
    this.imageFile = null;
    this.imagePreview = null;
    this.modal.show();
  }

  openEditModal(article: any): void {
    this.editingId = article.id;
    this.modalTitle = 'Modifier l\'article';
    this.articleForm.patchValue({
      titre: article.titre,
      description: article.description,
      type_id: article.type_id
    });
    if (article.photo) {
      this.imagePreview = this.getImageUrl(article.photo);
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
    if (this.articleForm.invalid) return;

    this.isSubmitting = true;
    const formData = new FormData();
    Object.entries(this.articleForm.value).forEach(([key, value]) => {
      formData.append(key, value as string);
    });
    if (this.imageFile) {
      formData.append('photo', this.imageFile);
    }

    const request = this.editingId
      ? this.apiService.updateAPropos(this.editingId, formData)
      : this.apiService.createAPropos(formData);

    request.subscribe({
      next: () => {
        this.successMessage = this.editingId
          ? 'Article mis à jour avec succès.'
          : 'Article créé avec succès.';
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

  deleteArticle(id: number): void {
    if (confirm('Supprimer cet article ?')) {
      this.apiService.deleteAPropos(id).subscribe({
        next: () => {
          this.successMessage = 'Article supprimé.';
          setTimeout(() => (this.successMessage = null), 3000);
          this.loadData();
        },
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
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
  getTypeName(typeId: number): string {
  const type = this.types.find(t => t.id === typeId);
  return type ? type.nom : '';
}
}
