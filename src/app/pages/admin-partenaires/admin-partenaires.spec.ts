import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPartenaires } from './admin-partenaires';

describe('AdminPartenaires', () => {
  let component: AdminPartenaires;
  let fixture: ComponentFixture<AdminPartenaires>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPartenaires],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPartenaires);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
