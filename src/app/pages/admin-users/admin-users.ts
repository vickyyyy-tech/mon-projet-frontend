import { Component , OnInit , ChangeDetectorRef, AfterViewInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import { FormsModule } from '@angular/forms';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css',
})
export class AdminUsers  implements OnInit,AfterViewInit{
  users: any[] = [];
  roles: any[] = [];
  titres: any[] = [];
  loading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  searchTerm: string = '';

  selectedUser: any = null;
  selectedRoleId: number | null = null;
  selectedTitreId: number | null = null;

  private roleModal: any;
  private titreModal: any;

  constructor(private apiService: ApiService,private cdr: ChangeDetectorRef, private auth: Auth) {}
  ngOnInit(): void {
      const currentUser = this.auth.getUser();
      const isAdmin=currentUser?.role?.some((r: any) => r.name === 'Administrateur');
      if(!isAdmin){
        this.errorMessage='Accès refusé. Vous devez être administrateur pour accéder à cette page.';
        return;
      }
      this.loadUsers();
      this.loadRoles();
      this.loadTitres();
  }
  ngAfterViewInit(): void {
    const roleModalEl = document.getElementById('roleModal');
    const titreModalEl = document.getElementById('titreModal');
    if (roleModalEl) {
      this.roleModal = new bootstrap.Modal(roleModalEl);
    }
    if (titreModalEl) {
      this.titreModal = new bootstrap.Modal(titreModalEl);
    }
  }

  loadUsers(): void {
    this.loading = true;
    this.apiService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data.users || [] || data; // adapter selon la structure de la réponse
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors du chargement des utilisateurs.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
  loadRoles(): void {
    this.apiService.getRoles().subscribe({
      next: (data) => {
        console.log('Rôles chargés :', data);
        this.roles = data.roles || [] || data; // adapter selon la structure de la réponse
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors du chargement des rôles.';
        this.cdr.detectChanges();
      }
    });
  }
  loadTitres(): void {
    this.apiService.getTitres().subscribe({
      next: (data) => {
        console.log('Titres chargés :', data);
        this.titres = data.titres || [] || data; // adapter selon la structure de la réponse
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors du chargement des titres.';
        this.cdr.detectChanges();
      }
    });
  }
  activateUser(userId: number): void {
    if (!confirm('Activer cet utilisateur ?')) return;
    this.apiService.activateUser(userId).subscribe({
      next: () => {
        this.successMessage = 'Utilisateur activé.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loadUsers();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        if (err.status === 404) {
        this.errorMessage = 'Utilisateur non trouvé ou déjà actif.';
      } else {
        this.errorMessage = 'Erreur lors de l\'activation.';
      }
      setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.cdr.detectChanges();
      }
    });
  }
  deactivateUser(userId: number): void {
    if (!confirm('Désactiver cet utilisateur ?')) return;
    this.apiService.deactivateUser(userId).subscribe({
      next: () => {
        this.successMessage = 'Utilisateur désactivé.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loadUsers();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        if (err.status === 404) {
        this.errorMessage = 'Utilisateur non trouvé ou déjà désactivé.';
      } else {
        this.errorMessage = 'Erreur lors de la désactivation.';
      }
      setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.cdr.detectChanges();
      }
    });
  }
  banishUser(userId: number): void {
    if (!confirm('Bannir cet utilisateur ?')) return;
    this.apiService.banishUser(userId).subscribe({
      next: () => {
        this.successMessage = 'Utilisateur banni.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loadUsers();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        if (err.status === 404) {
        this.errorMessage = 'Utilisateur non trouvé ou déjà banni.';
      } else {
        this.errorMessage = 'Erreur lors du bannissement.';
      }
      setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.cdr.detectChanges();
      }
    });
  }
  openRoleModal(user: any): void {
    this.selectedUser = user;
    this.selectedRoleId = null;
    this.roleModal?.show();
  }
  assignRole(): void {
    if (!this.selectedUser || !this.selectedRoleId) return;
    this.apiService.giveRole(this.selectedUser.id, this.selectedRoleId).subscribe({
      next: () => {
        this.successMessage = 'Rôle attribué.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.roleModal?.hide();
        this.loadUsers();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors de l\'attribution du rôle.';
        this.cdr.detectChanges();
      }
    });
  }
  openTitreModal(user: any): void {
    this.selectedUser = user;
    this.selectedTitreId = null;
    this.titreModal?.show();
  }
  assignTitre(): void {
    if (!this.selectedUser || !this.selectedTitreId) return;
    this.apiService.giveTitre(this.selectedUser.id, this.selectedTitreId).subscribe({
      next: () => {
        this.successMessage = 'Titre attribué.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.titreModal?.hide();
        this.loadUsers();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur lors de l\'attribution du titre.';
        this.cdr.detectChanges();
      }
    });
  }
  get filteredUsers(): any[] {
    if (!this.searchTerm) return this.users;
    const term = this.searchTerm.toLowerCase();
    return this.users.filter(user =>
      user.nom?.toLowerCase().includes(term) ||
      user.prenom?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term)
    );
  }

}
