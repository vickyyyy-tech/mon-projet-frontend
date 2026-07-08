import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';
@Component({
  selector: 'app-admin-adhesions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-adhesions.html',
  styleUrl: './admin-adhesions.css',
})
export class AdminAdhesions {
  adhesions: any[] = [];
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  searchTerm: string = '';
  selectedAdhesion: any = null;
  selectedFiles: any[] = [];
  specialitesMap: { [key: number]: string } = {};


  constructor(private apiService: ApiService,private cdr: ChangeDetectorRef, private auth: Auth) {}
  ngOnInit(): void {
      console.log('AdminAdhesions chargé');
        const currentUser = this.auth.getUser();
        console.log('Utilisateur courant:', currentUser);
        const isAdmin = currentUser?.role?.some((r: any) => r.name === 'Administrateur');
        console.log('Est administrateur ?', isAdmin);
        if (!isAdmin) {
          this.errorMessage = 'Accès refusé. Vous devez être administrateur pour accéder à cette page.';
          console.warn('Accès refusé : utilisateur non admin');
          return;
         }
         this.loadSpecialites();
 console.log('5. Avant loadAdhesions');
  this.loadAdhesions();
  console.log('6. Après loadAdhesions');
  }
  get filteredAdhesions(): any[] {
    if (!this.searchTerm) return this.adhesions;
    const term = this.searchTerm.toLowerCase();
    return this.adhesions.filter(a =>
      a.nom?.toLowerCase().includes(term) ||
      a.prenom?.toLowerCase().includes(term) ||
      a.email?.toLowerCase().includes(term)
    );
  }
  loadSpecialites(): void {
    console.log('loadSpecialites appelée');
  this.apiService.getspecialites().subscribe({
    next: (data) => {
      const specialites = data.specialites || data;
      console.log('Spécialités reçues :', specialites);
      specialites.forEach((s: any) => {
        this.specialitesMap[s.id] = s.nom;
      });
      console.log('SpecialitesMap :', this.specialitesMap);
    },
    error: (err) => {
      console.error('Erreur chargement spécialités :', err);
    }
  });
}
  loadAdhesions(): void {
    console.log('7. loadAdhesions appelé');
  this.loading = true;
  console.log('8. Appel API getAdhesions');
  this.apiService.getAdhesions().subscribe({
    next: (data) => {
      console.log('9. Données reçues :', data);
        this.adhesions = data.demandes || data.adhesions || []; // adapter selon la structure de la réponse
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('10. Erreur API :', err);
        this.errorMessage = err.error.message;
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
  acceptAdhesion(id: number): void {
    if (!confirm('Accepter cette demande d’adhésion ?')) return;
    this.apiService.acceptAdhesion(id).subscribe({
      next: () => {
        this.successMessage = 'Adhésion acceptée avec succès.';
        setTimeout(() => {
          this.successMessage ='';
          this.cdr.detectChanges();
        }, 3000);
        this.loadAdhesions();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err.error.message || 'Erreur lors de l’acceptation.';
        setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 8000);
        this.cdr.detectChanges();
      },
    });
  }
  rejectAdhesion(id: number): void {
    if (!confirm('Rejeter cette demande d’adhésion ?')) return;
    this.apiService.rejectAdhesion(id).subscribe({
      next: () => {
        this.successMessage = 'Adhésion rejetée avec succès.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
        this.loadAdhesions();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err.error.message || 'Erreur lors du rejet.';
        setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.cdr.detectChanges();
      },
    });
  }
  openFilesModal(adhesion: any): void {
    this.selectedAdhesion = adhesion;
    this.selectedFiles = adhesion.fichiers || [];
    const modalEl = document.getElementById('filesModal');
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
    }
  }

  getFileUrl(chemin: string): string {
    // Supposons que le chemin est déjà relatif (ex: 'fichiers/photo.jpg')
    return `http://localhost:8000${chemin}`;
  }

}
