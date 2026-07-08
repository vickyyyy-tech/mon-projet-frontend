import { Component, OnInit, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../service/api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-accueil',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './accueil.html',
  styleUrls: ['./accueil.css']
})
export class Accueil implements OnInit {
  publications: any[] = [];
  loading = false;
  error: string | null = null;

  constructor(private apiService: ApiService,private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadRecentPublications();
  }

  loadRecentPublications(): void {
    this.loading = true;
    this.apiService.getRecentPublications().subscribe({
      next: (data) => {
        // Ajustez selon la structure réelle de l'API
        this.publications = data.publication || data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.error = 'Impossible de charger les dernières publications.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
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
