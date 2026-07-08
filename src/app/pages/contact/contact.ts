import { Component , OnInit , ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../service/api.service';
import { FormBuilder,FormGroup,ReactiveFormsModule,Validators } from '@angular/forms';
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact implements OnInit{
  contactForm: FormGroup;
  contactInfo: any = null;
  loadingInfo = false;
  isSending = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  constructor(private apiService: ApiService, private fb: FormBuilder, private cdr: ChangeDetectorRef) {
    this.contactForm = this.fb.group({
      nom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      sujet: ['', Validators.required],
      message: ['', Validators.required]
    });
  }
  ngOnInit(): void {
      this.loadContactInfos();
  }
    //getteurs
    get nom() {
      return this.contactForm.get('name');
    }
    get email() {
      return this.contactForm.get('email');
    }
    get sujet() {
      return this.contactForm.get('sujet');
    }
    get message() {
      return this.contactForm.get('message');
    }
  loadContactInfos(): void {
    this.loadingInfo = true;
    this.apiService.getContactInfo().subscribe({
      next: (data) => {
        if (data && data.contacts && data.contacts.length > 0) {
        this.contactInfo = data.contacts[0];
      } else if (Array.isArray(data) && data.length > 0) {
        this.contactInfo = data[0];
      }
        this.loadingInfo = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.loadingInfo = false;
        this.cdr.detectChanges();
      }
    });
  }
  onSubmit(): void {
    if (this.contactForm.invalid) {
      return;
    }
    this.isSending = true;
    this.successMessage = null;
    this.errorMessage = null;
    const messageData = this.contactForm.value;
    this.apiService.sendContactMessage(messageData).subscribe({
      next: (response) => {
        this.successMessage = 'Votre message a été envoyé avec succès.';
        this.contactForm.reset();
        this.isSending = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Une erreur est survenue lors de l\'envoi de votre message. Veuillez réessayer.';
        this.isSending = false;
        this.cdr.detectChanges();
      }
    });
  }
}
