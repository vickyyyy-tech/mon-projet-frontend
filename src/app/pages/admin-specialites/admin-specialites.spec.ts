import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSpecialites } from './admin-specialites';

describe('AdminSpecialites', () => {
  let component: AdminSpecialites;
  let fixture: ComponentFixture<AdminSpecialites>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSpecialites],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminSpecialites);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
