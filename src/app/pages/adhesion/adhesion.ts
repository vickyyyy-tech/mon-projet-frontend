import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';

@Component({
  selector: 'app-adhesion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './adhesion.html',
  styleUrls: ['./adhesion.css']
})
export class Adhesion implements OnInit {
  adhesionForm: FormGroup;
  specialites: any[] = [];
  isSubmitting = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  filesError: Record<string, string | null> = {
    photo: null,
    diplome: null,
    cv: null,
    acte_naissance: null
  };
  files: Record<string, File | null> = {
    photo: null,
    diplome: null,
    cv: null,
    acte_naissance: null
  };

  constructor(private fb: FormBuilder, private apiService: ApiService, private cdr: ChangeDetectorRef) {
    this.adhesionForm = this.fb.group({
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', Validators.required],
        date_naissance: ['', Validators.required],
      specialite_id: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadSpecialites();
  }

  loadSpecialites(): void {
    this.apiService.getspecialites().subscribe({
      next: (data) => {
        this.specialites = data.specialites || data;
      },
      error: (err) => console.error('Erreur chargement spécialités', err)
    });
  }

  get nom() { return this.adhesionForm.get('nom'); }
  get prenom() { return this.adhesionForm.get('prenom'); }
  get email() { return this.adhesionForm.get('email'); }
  get telephone() { return this.adhesionForm.get('telephone'); }
  get specialite_id() { return this.adhesionForm.get('specialite_id'); }
  get date_naissance() { return this.adhesionForm.get('date_naissance'); }

  onFileSelected(event: Event, field: string): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const file = input.files[0];
      // Vérification simple de type (peut être affinée)
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        this.filesError[field] = 'Format non accepté (JPEG, PNG, PDF uniquement).';
        this.files[field] = null;
        return;
      }
      this.filesError[field] = null;
      this.files[field] = file;
    } else {
      this.filesError[field] = 'Fichier requis.';
      this.files[field] = null;
    }
  }

  onSubmit(): void {
    if (this.adhesionForm.invalid) {
      this.adhesionForm.markAllAsTouched();
      return;
    }

    // Vérifier que tous les fichiers sont présents
    const requiredFiles = ['photo', 'diplome', 'cv', 'acte_naissance'];
    let missing = false;
    for (const f of requiredFiles) {
      if (!this.files[f]) {
        this.filesError[f] = 'Ce fichier est requis.';
        missing = true;
      } else {
        this.filesError[f] = null;
      }
    }
    if (missing) return;

    const formData = new FormData();
    formData.append('nom', this.adhesionForm.value.nom);
    formData.append('prenom', this.adhesionForm.value.prenom);
    formData.append('email', this.adhesionForm.value.email);
    formData.append('telephone', this.adhesionForm.value.telephone);
    formData.append('date_naissance', this.adhesionForm.value.date_naissance);
    formData.append('specialite', this.adhesionForm.value.specialite_id); // Note: champ attendu "specialite" (ID ou nom)
    formData.append('photo', this.files['photo']!);
    formData.append('diplome', this.files['diplome']!);
    formData.append('cv', this.files['cv']!);
    formData.append('acte_naissance', this.files['acte_naissance']!);

    this.isSubmitting = true;
    this.apiService.sendAdhesion(formData).subscribe({
      next: () => {
        this.successMessage = 'Votre demande d\'adhésion a été envoyée avec succès. Nous vous contacterons bientôt.';
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 5000);
        this.adhesionForm.reset();
        this.files = { photo: null, diplome: null, cv: null, acte_naissance: null };
        this.isSubmitting = false;
         this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Une erreur est survenue. Veuillez réessayer plus tard.';
        setTimeout(() => {
          this.errorMessage = '';
          this.cdr.detectChanges();
        }, 3000);
        this.isSubmitting = false;
         this.cdr.detectChanges();
      }
    });
  }
}
