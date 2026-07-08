import { Component,OnInit , ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../service/api.service';
import { CommonModule } from '@angular/common';
import { FormGroup } from '@angular/forms';
import { FormBuilder } from '@angular/forms';
import { Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule],
  templateUrl: './profil.html',
  styleUrl: './profil.css',
})
export class Profil {
  user: any;
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;
  editMode: boolean = false;
  editForm: FormGroup;
  passwordForm: FormGroup;
  passwordMode: boolean = false;
  specialites: any[] = [];

  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef, private fb: FormBuilder) {
    this.editForm= this.fb.group({
      prenom : ['' , [Validators.required]],
      nom : ['' , [Validators.required]],
      date_naissance : ['' , [Validators.required]],
      telephone : ['' , [Validators.required, Validators.pattern('^[0-9]+$')]],
      specialite_id : ['' , [Validators.required]],
    })
    this.passwordForm = this.fb.group({
      current_password: ['', [Validators.required]],
      new_password: ['', [Validators.required, Validators.minLength(8)]],
      confirm_password: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }
    passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('new_password')?.value;
    const confirmPassword = form.get('confirm_password')?.value;
    return newPassword === confirmPassword ? null :{ mismatch: true };
  }

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadspecialites();
  }
  loadUserInfo() {
    this.loading = true;
    console.log('Appel de getUserInfo');
    this.apiService.getUserInfo().subscribe({
      next: (data) => {
        console.log('User info:', data);
        this.user = data.data;
        this.editForm?.patchValue({
          prenom: this.user.prenom,
          nom: this.user.nom,
          date_naissance: this.user.date_naissance,
          telephone: this.user.telephone,
          specialite_id: this.user.specialite?.id
        });
        this.loading = false;
        this.cdr.detectChanges();

      },

      error: (error) => {
        console.error('Error fetching user info:', error);
        this.errorMessage = 'Impossible de charger les informations du profil. Veuillez réessayer plus tard.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }
  loadspecialites() {
    this.apiService.getspecialites().subscribe({
      next: (data) => {
        console.log('Specialites:', data);
        this.specialites = data.specialites;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error fetching specialites:', error);
        this.errorMessage = 'Impossible de charger les spécialités. Veuillez réessayer plus tard.';
        this.cdr.detectChanges();
      }
    });
  }
  toggleEdit() {
    this.editMode = !this.editMode;
    if (this.editMode) {
      this.editForm?.patchValue({
        prenom: this.user.prenom,
        nom: this.user.nom,
        date_naissance: this.user.date_naissance,
        telephone: this.user.telephone,
        specialite_id: this.user.specialite?.id
      });
    }
  }
  togglePasswordMode() {
    this.passwordMode = !this.passwordMode;
    if (!this.passwordMode) {
      this.passwordForm.reset();
    }
  }
  onPasswordUpdate() {
    if (this.passwordForm?.invalid) {
      this.errorMessage = 'Veuillez remplir tous les champs correctement.';
      return;
    }
    const formValue = this.passwordForm.value;
    const passwordData = {
      password: this.passwordForm.value.current_password,
      new_password: this.passwordForm.value.new_password,
      new_password_confirmation: this.passwordForm.value.confirm_password
    }
    this.apiService.updatePassword(passwordData).subscribe({
      next: (response) => {
        console.log('Mot de passe mis à jour avec succès', response);
        this.passwordForm.reset();
        this.passwordMode = false;
        this.errorMessage = '';
        this.successMessage = 'Mot de passe mis à jour avec succès.';
         setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur changement mot de passe', error);
        if (error.error && error.error.errors) {
        const messages = Object.values(error.error.errors).flat().join(' ');
        this.errorMessage = messages;
        } else {
        this.errorMessage = error.error?.message || 'Erreur lors du changement de mot de passe.';
        }
        this.cdr.detectChanges();
    }
    });
  };

  onUpdate() {
    if (this.editForm?.invalid) {
      this.errorMessage = 'Veuillez remplir tous les champs correctement.';
      return;
    }
    const formValue = this.editForm.value;
      const updatedData = {
        prenom: formValue.prenom,
        nom: formValue.nom,
        date_naissance: formValue.date_naissance,
        telephone: formValue.telephone,
        specialite: formValue.specialite_id  // ← clé renommée
      };
    this.apiService.updateUser(updatedData).subscribe({
      next: (response) => {
        console.log('Profil mis à jour avec succès', response);
        this.loadUserInfo();
        this.editMode = false;
        this.errorMessage = '';
        this.successMessage = 'Profil mis à jour avec succès.';
        this.cdr.detectChanges();
        setTimeout(() => {
          this.successMessage = '';
          this.cdr.detectChanges();
        }, 3000);

      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du profil:', error);
        this.errorMessage = 'Une erreur est survenue lors de la mise à jour du profil. Veuillez réessayer.';
        this.cdr.detectChanges();
      }
    });
  }
}
