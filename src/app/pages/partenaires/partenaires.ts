import { Component , OnInit , ChangeDetectorRef} from '@angular/core';
import { ApiService } from '../../service/api.service';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
@Component({
  selector: 'app-partenaires',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './partenaires.html',
  styleUrl: './partenaires.css',
})
export class Partenaires {
  partenaires: any[] = [];
  loading = false;
  errorMessage: string | null = null;

  constructor(private apiService: ApiService,private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loadPartenaires();
  }

  loadPartenaires(): void {
    this.loading = true;
    this.errorMessage = null;

    this.apiService.getPartenaire().subscribe(
      (data) => {
        // La réponse peut être un tableau direct ou un objet avec une propriété
        if (Array.isArray(data)) {
          this.partenaires = data;
        } else if (data && data.partenaires) {
          this.partenaires = data.partenaires;
        } else {
          this.partenaires = [];
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Erreur chargement partenaires', error);
        this.errorMessage = error.error?.message || 'Erreur de chargement des partenaires.';
        this.loading = false;
        this.cdr.detectChanges(); // mettre à jour la vue en cas d'erreur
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
