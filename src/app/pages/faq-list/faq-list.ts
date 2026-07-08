import { Component, OnInit, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../service/auth';

@Component({
  selector: 'app-faq-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './faq-list.html',
  styleUrl: './faq-list.css',
})
export class FaqList implements OnInit{
  questions: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  showNewQuestionForm = false;
  newQuestionContenu = '';
  currentUser: any = null;

  constructor(private apiService: ApiService, private Auth: Auth, private cdr: ChangeDetectorRef) {
    this.currentUser = this.Auth.getUser();
  }

  ngOnInit(): void {
    this.loadQuestions();
  }

  loadQuestions(): void {
    this.loading = true;
    this.apiService.getQuestions().subscribe({
      next: (data) => {
        console.log(data);
        this.questions = data.questions || []; // adapter selon la structure de la réponse
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement des questions';
        console.error(err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
  createQuestion(): void {
    if (!this.newQuestionContenu.trim()) {
      this.errorMessage = 'Le contenu de la question ne peut pas être vide.';
      return;
    }
    this.apiService.createQuestion({ contenu: this.newQuestionContenu }).subscribe({
      next: (data) => {
        this.newQuestionContenu = '';
        this.showNewQuestionForm = false;
        this.successMessage='Message ajoute avec success';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.loadQuestions();
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors de la création de la question';
        console.error(err);
      }
    });
  }
  deleteQuestion(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette question ?')) {
      this.apiService.deleteQuestion(id).subscribe({
        next: () => {
          this.loadQuestions();
          this.successMessage = 'Question supprimée avec succès';
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 5000);
        },
        error: (err) => {
          this.errorMessage = 'Erreur lors de la suppression de la question';
          console.error(err);
        }
      });
    }
  }
  editQuestion(question: any): void {
    if (!this.isOwner(question)) {
    this.errorMessage = 'Vous ne pouvez modifier que vos propres questions.';
    return;
  }
    const newContenu = prompt('Modifier le contenu de la question:', question.contenu);
    if (newContenu !== null && newContenu.trim() !== '') {
      this.apiService.updateQuestion(question.id, newContenu).subscribe({
        next: () => {
          this.loadQuestions();
          this.successMessage = 'Question mise à jour avec succès';
          setTimeout(() => {
            this.successMessage = '';
            this.cdr.detectChanges();
          }, 5000);
        },
        error: (err) => {
          this.errorMessage = 'Erreur lors de la mise à jour de la question';
          console.error(err);
        }
      });
    }
  }
  isOwner(question: any): boolean {
    return this.currentUser && question.user_id === this.currentUser.id;
  }
}
