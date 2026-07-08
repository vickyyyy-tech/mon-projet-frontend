import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminTypesPublication } from './admin-types-publication';

describe('AdminTypesPublication', () => {
  let component: AdminTypesPublication;
  let fixture: ComponentFixture<AdminTypesPublication>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminTypesPublication],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminTypesPublication);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
