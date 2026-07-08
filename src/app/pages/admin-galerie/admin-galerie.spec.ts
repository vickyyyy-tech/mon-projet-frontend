import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminGalerie } from './admin-galerie';

describe('AdminGalerie', () => {
  let component: AdminGalerie;
  let fixture: ComponentFixture<AdminGalerie>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminGalerie],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminGalerie);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
