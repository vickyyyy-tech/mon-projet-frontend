import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminAdhesions } from './admin-adhesions';

describe('AdminAdhesions', () => {
  let component: AdminAdhesions;
  let fixture: ComponentFixture<AdminAdhesions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAdhesions],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAdhesions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
