import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminAPropos } from './admin-a-propos';

describe('AdminAPropos', () => {
  let component: AdminAPropos;
  let fixture: ComponentFixture<AdminAPropos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminAPropos],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminAPropos);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
