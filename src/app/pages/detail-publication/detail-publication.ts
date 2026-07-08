import { Component, OnInit , ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { RouterLink ,RouterLinkActive, ActivatedRoute } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-detail-publication',
  standalone: true,
  imports: [ CommonModule, RouterLink],
  templateUrl: './detail-publication.html',
  styleUrl: './detail-publication.css',
})
export class DetailPublication implements OnInit {
  publication: any = null;
  loading = false;
  error: string | null = null;
  constructor(private apiService: ApiService,  private route: ActivatedRoute,private cdr: ChangeDetectorRef) {}
  ngOnInit(): void {
      this.loading=true;
      const id =this.route.snapshot.paramMap.get('id');
      if (id) {
            this.apiService.getpublication(+id).subscribe({
              next: (data) => {
                console.log('detail de la publcation:',data);
                this.publication = data.publication;
                this.loading = false;
                this.cdr.detectChanges();
              },
              error: (err) => {
                this.error = 'Erreur lors du chargement de la publication';
                console.error(err);
                this.loading = false;
                this.cdr.detectChanges();
              }
            });
          }
          else{
            this.error = 'ID de publication manquant';
            this.loading = false;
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

