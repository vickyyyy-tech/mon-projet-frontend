import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';

@Component({
  selector: 'app-faq-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './faq-detail.html',
  styleUrls: ['./faq-detail.css']
})
export class FaqDetail implements OnInit {
  question: any = null;
  reponses: any[] = [];
  loading = false;
  successMessage:string | null = null;
  errorMessage: string | null = null;
  newReponseContenu = '';
  parentReponseId: number | null = null;
  currentUser: any = null;

  constructor(
    private route: ActivatedRoute,
    private apiService: ApiService,
    private auth: Auth,
    private cdr: ChangeDetectorRef
  ) {
    this.currentUser = this.auth.getUser();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadQuestion(+id);
    } else {
      this.errorMessage = 'ID de question manquant.';
    }
  }

  loadQuestion(id: number): void {
    this.loading = true;
    this.apiService.getQuestion(id).subscribe({
      next: (data) => {
        console.log('Données brutes :', data);
        // Extraction robuste : la réponse a la forme { question: {...}, responses: [...] }
        const questionWrapper = data.question;
        this.question = questionWrapper.question;
        // Si l'objet question est encapsulé une fois de plus
        this.reponses = (questionWrapper.responses || []).map((item: any) => item.reponse);
      console.log('Question extraite :', this.question);
      console.log('Réponses extraites :', this.reponses);
      this.loading = false;
      this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  createReponse(): void {
    if (!this.newReponseContenu.trim()) {
      this.errorMessage = 'Le contenu de la réponse est vide.';
      return;
    }
    if (!this.question) {
      console.warn('Question non encore chargée');
      this.errorMessage = 'Veuillez attendre le chargement de la question.';
      return;
    }
    if (!this.question.id) {
      console.error('ID de question manquant', this.question);
      this.errorMessage = 'Impossible d\'envoyer la réponse : ID de question invalide.';
      return;
    }

    const data: any = { contenu: this.newReponseContenu };
    if (this.parentReponseId) {
      data.reponse_id = this.parentReponseId;
    } else {
      data.question_id = this.question.id;
    }
    console.log('Données envoyées :', data);

    this.apiService.createReponse(data).subscribe({
      next: () => {
        this.newReponseContenu = '';
        this.parentReponseId = null;
        this.successMessage ='Reponse enregistre avec success';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loadQuestion(this.question.id);
      },
      error: (err) => {
        console.error('Erreur envoi réponse', err);
        if (err.status === 422 && err.error?.errors) {
          const messages = Object.values(err.error.errors).flat().join(' ');
          this.errorMessage = messages;
        } else {
          this.errorMessage = 'Erreur lors de l\'envoi de la réponse.';
        }
      }
    });
  }

  deleteReponse(id: number): void {
    if (confirm('Supprimer cette réponse ?')) {
      this.apiService.deleteReponse(id).subscribe({
        next: () => this.loadQuestion(this.question.id),
        error: (err) => {
          console.error(err);
          this.errorMessage = 'Erreur lors de la suppression.';
        }
      });
    }
  }

  setParentReponse(reponse: any): void {
    this.parentReponseId = reponse.id;
    setTimeout(() => {
      const textarea = document.querySelector('textarea');
      if (textarea) textarea.focus();
    });
  }

  canDelete(reponse: any): boolean {
    return this.currentUser && reponse.user_id === this.currentUser.id;
  }
}
