import { Component, HostListener} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { ViewEncapsulation } from '@angular/core';
import { Auth } from './service/auth';
import { RouterLinkActive,RouterLink,Router } from '@angular/router';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLinkActive, RouterLink, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
  encapsulation: ViewEncapsulation.None
})
export class AppComponent {
  isSidebarCollapsed = false;
  isMobile = window.innerWidth <= 768;
  isMobileSidebarOpen = false;
   loggedIn$: Observable<boolean>;  // ← déclaration sans initialisation

  constructor(public auth: Auth, private router: Router) {
    this.loggedIn$ = this.auth.loggedIn$;  // ← initialisation ici
this.loggedIn$.subscribe(value => console.log('loggedIn$ changed:', value));
  }
  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  toggleMobileSidebar() {
    this.isMobileSidebarOpen = !this.isMobileSidebarOpen;
  }
  logout() {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: (err) => {
        console.error(err);
        // Nettoyage manuel en cas d'erreur
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Forcer la mise à jour de l'observable
        this.auth['loggedInSubject'].next(false);
        this.router.navigate(['/']);
      }
    });
  }

  @HostListener('window:resize')
  onResize() {
    this.isMobile = window.innerWidth <= 768;
    if (!this.isMobile) {
      this.isMobileSidebarOpen = false; // fermer le menu mobile si on repasse en desktop
    }
  }
}
