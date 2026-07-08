import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import { environment } from '../../../environments/environment';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-galerie',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-galerie.html',
  styleUrls: ['./admin-galerie.css']
})
export class AdminGalerie implements OnInit, AfterViewInit {
  mediaList: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  selectedFiles: File[] = [];
  isUploading = false;

  private modal: any;

  constructor(private apiService: ApiService, private auth: Auth , private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    // Vérifier admin
    const user = this.auth.getUser();
    const isAdmin = user?.role?.some((r: any) => r.name === 'Administrateur');
    if (!isAdmin) {
      this.errorMessage = 'Accès refusé. Vous devez être administrateur.';
      return;
    }
    this.loadGalerie();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('uploadModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadGalerie(): void {
    this.loading = true;
    this.apiService.getGalerieAdmin().subscribe({
      next: (data) => {
        // La réponse a la forme { photos: [...], videos: [...] }
        // On fusionne les deux tableaux
        this.mediaList = [...(data.photos || []), ...(data.videos || [])];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement de la galerie.';
        setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openUploadModal(): void {
    this.selectedFiles = [];
    this.modal.show();
  }

  onFilesSelected(event: any): void {
    this.selectedFiles = Array.from(event.target.files);
  }

  uploadFiles(): void {
    if (!this.selectedFiles.length) return;
    this.isUploading = true;
    this.apiService.uploadGalerie(this.selectedFiles).subscribe({
      next: () => {
        this.successMessage = 'Fichiers uploadés avec succès.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.modal.hide();
        this.loadGalerie();
        this.isUploading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || 'Erreur lors de l\'upload.';
        setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        setTimeout(() => (this.errorMessage = null), 5000);
        this.isUploading = false;
      }
    });
  }

  deleteMedia(id: number): void {
    if (!confirm('Supprimer ce média ?')) return;
    this.apiService.deleteGalerie(id).subscribe({
      next: () => {
        this.successMessage = 'Média supprimé.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loadGalerie();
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

  getFileUrl(chemin: string): string {
    if (!chemin) return '';
    if (chemin.startsWith('http')) return chemin;
    let cleanPath = chemin.replace(/^\/+/, '').replace(/^storage\//, '');
    return `${environment.storageUrl}/${cleanPath}`;
  }

  isImage(chemin: string): boolean {
    const ext = chemin.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'svg', 'gif'].includes(ext || '');
  }
}
