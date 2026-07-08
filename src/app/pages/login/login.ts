import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { Router ,RouterLink } from '@angular/router';
import { Auth } from '../../service/auth';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  loginForm: FormGroup;
  isloading = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;

  constructor(private apiService: ApiService, private router: Router, private fb: FormBuilder, private cdr: ChangeDetectorRef, private Auth: Auth) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required , Validators.email],],
      password: ['', [Validators.required , Validators.minLength(8)]],
    });
   }
    get email() {
      return this.loginForm.get('email');
    }
    get password() {
      return this.loginForm.get('password');
    }

  onSubmit() {
    if (this.loginForm.invalid)
      return;
    this.isloading = true;
    this.errorMessage = null;
    const { email, password } = this.loginForm.value;
    this.apiService.login(email, password).subscribe({
      next: (response) => {
        console.log('etat de la reponse:', response);
        const token = response.accessToken|| response.token;
        if (token){
          this.Auth.setsession(token, response.user || response.info);
        }
        this.isloading = false;
        this.router.navigate(['/']);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('erreur lors du login:', err);
        this.errorMessage = err.error?.message ||'Email ou mot de passe incorrect';
        this.isloading = false;
        this.cdr.detectChanges();

      }
    });
  }
}
