import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-portees',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-portees.html',
  styleUrls: ['./admin-portees.css']
})
export class AdminPortees implements OnInit, AfterViewInit {
  portees: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  porteeForm: FormGroup;
  editingId: number | null = null;
  isSubmitting = false;
  modalTitle = '';

  private modal: any;

  constructor(
    private apiService: ApiService,
    private auth: Auth,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {
    this.porteeForm = this.fb.group({
      nom: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const user = this.auth.getUser();
    const isAdmin = user?.role?.some((r: any) => r.name === 'Administrateur');
    if (!isAdmin) {
      this.errorMessage = 'Accès refusé. Vous devez être administrateur.';
      return;
    }
    this.loadPortees();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('porteeModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadPortees(): void {
    this.loading = true;
  this.apiService.getAllPortees().subscribe({
    next: (data) => {
      // La réponse peut être un tableau direct ou { portees: [...] }
      let porteesArray: any[] = [];
      if (Array.isArray(data)) {
        porteesArray = data;
      } else if (data && Array.isArray(data.portees)) {
        porteesArray = data.portees;
      }
      else if (data && Array.isArray(data.portee)) {
        porteesArray = data.portee;
      }
      else {
        console.error('Format inattendu', data);
      }
      this.portees = porteesArray;
      this.loading = false;
      this.cdr.detectChanges(); // Pour forcer la mise à jour (évite NG0100)
    },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Erreur de chargement des portées.';
        this.loading = false;
      }
    });
  }

}
