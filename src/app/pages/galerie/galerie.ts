import { Component , OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-galerie',
  standalone: true,
  imports: [CommonModule ],
  templateUrl: './galerie.html',
  styleUrl: './galerie.css',
})
export class Galerie implements OnInit{
  galerie: any[] = [];
  loading = false;
  error: string | null = null;
  baseUrl = 'http://localhost:8000';

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit(): void {
    this.loading = true;
    this.apiService.getGalerie().subscribe({
      next: (data) => {
        console.log(data);
        this.galerie = [...(data.photos || []), ...(data.videos || [])];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement de la galerie';
        console.error(err);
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
