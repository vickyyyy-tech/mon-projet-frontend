import { Component,ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../service/api.service';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-a-propos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './a-propos.html',
  styleUrl: './a-propos.css',
})
export class APropos {
  tabs = [
    { id: 'presentation', label: 'Présentation', icon: 'bi bi-house-door' },
    { id: 'missions', label: 'Missions', icon: 'bi bi-bullseye' },
    { id: 'vision', label: 'Vision', icon: 'bi bi-eye' },
    { id: 'qui_sommes_nous', label: 'Qui sommes-nous ?', icon: 'bi bi-people' },
    { id: 'composition', label: 'Composition', icon: 'bi bi-diagram-3' },
    { id: 'adhesion', label: 'Adhésion', icon: 'bi bi-pencil-square' }
  ];
  activeTab = 'presentation'; // onglet par défaut
  content: any = null;
  loading = false;
  errorMessage: string | null = null;

  constructor(private apiService: ApiService,private cdr: ChangeDetectorRef) {
    this.loadSection(this.activeTab); // charger le contenu de l'onglet par défaut
  }

  loadSection(section: string): void {
    this.activeTab = section;
    this.loading = true;
    this.errorMessage = null;

    let observable;
    switch (section) {
      case 'presentation':
        observable = this.apiService.getPresentation();
        break;
      case 'missions':
        observable = this.apiService.getMission();
        break;
      case 'vision':
        observable = this.apiService.getVision();
        break;
      case 'qui_sommes_nous':
        observable = this.apiService.getQuiSommesNous();
        break;
      case 'composition':
        observable = this.apiService.getComposition();
        break;
      case 'adhesion':
        observable = this.apiService.getAdhesion();
        break;
      default:
        observable = this.apiService.getPresentation();
    }

    observable.subscribe(
     (data) => {
        console.log('Données API brutes :', data);
        this.content = data.article || data;
        this.loading = false;
        this.cdr.detectChanges(); // mettre à jour la vue
      },
      (error) => {
         console.error('Erreur chargement', error);
        this.errorMessage = error.error?.message || 'Erreur de chargement du contenu.';
        this.loading = false;
        this.cdr.detectChanges(); // mettre à jour la vue
      }
    );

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
