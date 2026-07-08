import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPortees } from './admin-portees';

describe('AdminPortees', () => {
  let component: AdminPortees;
  let fixture: ComponentFixture<AdminPortees>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPortees],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminPortees);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
