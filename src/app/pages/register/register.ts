import { Component, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { Router ,RouterLink } from '@angular/router';
import { Auth } from '../../service/auth';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  registerForm: FormGroup;
  isloading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  specialites: any[] = [];

  constructor(private apiService: ApiService, private router: Router, private fb: FormBuilder, private cdr: ChangeDetectorRef, private Auth: Auth) {
    this.registerForm = this.fb.group({
      prenom: ['', [Validators.required]],
      nom: ['', [Validators.required]],
      email: ['', [Validators.required , Validators.email],],
      date_naissance: ['', [Validators.required]],
      telephone: ['', [Validators.required  ,Validators.pattern(/^[0-9]+$/)]],
      password: ['', [Validators.required , Validators.minLength(8)]],
      password_confirmation: ['', [Validators.required , Validators.minLength(8)]],
      specialite_id: ['', [Validators.required]],
    }, { validators: this.passwordMatchValidator });
  }
  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password');
    const confirm = control.get('password_confirmation');
    return password && confirm && password.value !== confirm.value ? { mismatch: true } : null;
  }
  get prenom() {
    return this.registerForm.get('prenom');
  }
  get nom() {
    return this.registerForm.get('nom');
  }
  get email() {
    return this.registerForm.get('email');
  }
  get date_naissance() {
    return this.registerForm.get('date_naissance');
  }
  get telephone() {
    return this.registerForm.get('telephone');
  }
  get password() {
    return this.registerForm.get('password');
  }
  get password_confirmation() {
    return this.registerForm.get('password_confirmation');
  }
  get specialite_id() {
    return this.registerForm.get('specialite_id');
  }

  ngOnInit() {
    this.loadSpecialites();
  }
  loadSpecialites() {
    this.apiService.getspecialites().subscribe({
      next: (data) => {
        this.specialites = data.specialites;
      },
      error: (err) => {
        console.error(err);
      }
    });
  }
  onSubmit() {
    if (this.registerForm.invalid)
      return;
    this.isloading = true;
    this.errorMessage = null;
    const userData = this.registerForm.value;
    this.apiService.register(userData).subscribe({
      next: (response) => {
        console.log('inscrit avec success', response);
        const token = response.accessToken || response.token;
        if (token){
          this.Auth.setsession(token, response.user || response.info);
        }
        this.isloading = false;
        this.router.navigate
         this.router.navigate(['/login'], { queryParams: { registered: 'true' } });
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('erreur lors de l\'inscription:', err);
        console.log('Détails de l\'erreur (err.error) :', err.error);
         if (err.error && err.error.errors) {
    // Si Laravel renvoie un objet errors, on peut concaténer les messages
        const messages = Object.values(err.error.errors).flat().join(' ');
        this.errorMessage = messages;
        } else {
        this.errorMessage = err.error?.message || 'Erreur lors de l\'inscription';
        }
        this.isloading = false;
        this.cdr.detectChanges();

      }
    });
  }
}
