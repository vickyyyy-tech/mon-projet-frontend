import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminTitres } from './admin-titres';

describe('AdminTitres', () => {
  let component: AdminTitres;
  let fixture: ComponentFixture<AdminTitres>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminTitres],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminTitres);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
