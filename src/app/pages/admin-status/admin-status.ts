import { Component, OnInit, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../service/api.service';
import { Auth } from '../../service/auth';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-statuses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin-status.html',
  styleUrls: ['./admin-status.css']
})
export class AdminStatuses implements OnInit, AfterViewInit {
  statuses: any[] = [];
  loading = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  statusForm: FormGroup;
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
    this.statusForm = this.fb.group({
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
    this.loadStatuses();
  }

  ngAfterViewInit(): void {
    const modalEl = document.getElementById('statusModal');
    if (modalEl) {
      this.modal = new bootstrap.Modal(modalEl);
    }
  }

  loadStatuses(): void {
  this.loading = true;
  this.apiService.getAllStatuses().subscribe({
    next: (data) => {
      let statusesArray: any[] = [];
      if (Array.isArray(data)) {
        statusesArray = data;
      } else if (data && Array.isArray(data.statuses)) {
        statusesArray = data.statuses;
      } else if (data && Array.isArray(data.status)) {
        statusesArray = data.status;
      } else {
        console.error('Format inattendu', data);
      }
      this.statuses = statusesArray;
      this.loading = false;
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error(err);
      this.errorMessage = 'Erreur de chargement des statuts.';
      this.loading = false;
    }
  });
}
}
