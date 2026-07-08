import { Component , OnInit , ChangeDetectorRef} from '@angular/core';
import { ApiService } from '../../service/api.service';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-publications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './publications.html',
  styleUrl: './publications.css',
})
export class Publications implements OnInit {
  publications: any[] = [];
  loading= false;
  error: string | null = null;

  constructor(private apiService: ApiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.apiService.getPublications().subscribe({
      next: (data) => {
        console.log(data);
        this.publications = data.publication;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des publications';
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
