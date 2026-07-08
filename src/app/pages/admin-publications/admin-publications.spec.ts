import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPublications } from './admin-publications';

describe('AdminPublications', () => {
  let component: AdminPublications;
  let fixture: ComponentFixture<AdminPublications>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPublications],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPublications);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
