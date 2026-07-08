import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';

@Component({
  selector: 'app-carte-membre',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './carte-membre.html',
  styleUrls: ['./carte-membre.css']
})
export class CarteMembre implements OnInit {
  carte: any = null;
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private apiService: ApiService, private auth: Auth, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadCarte();
  }

  loadCarte(): void {
    this.loading = true;
    this.apiService.getCarte().subscribe({
      next: (data) => {
        // La réponse peut être un objet direct ou { carte: {...} }
        this.carte = data.carte || data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        if (err.status === 404) {
          // Pas de carte encore, ce n'est pas une erreur
          this.carte = null;
        } else {
          this.errorMessage = 'Impossible de charger la carte.';
        }
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  createCarte(): void {
    this.loading = true;
    this.apiService.createCarte().subscribe({
      next: (response) => {
        this.carte = response.carte || response;
        this.successMessage = 'Carte générée avec succès !';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors de la création de la carte.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  deleteCarte(): void {
    if (!confirm('Supprimer votre carte ?')) return;

    this.loading = true;
    const id = this.carte.id;
    this.apiService.deleteCarte(id).subscribe({
      next: () => {
        this.carte = null;
        this.successMessage = 'Carte supprimée.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors de la suppression.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
