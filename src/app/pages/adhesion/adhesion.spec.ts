import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Adhesion } from './adhesion';

describe('Adhesion', () => {
  let component: Adhesion;
  let fixture: ComponentFixture<Adhesion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Adhesion],
    }).compileComponents();

    fixture = TestBed.createComponent(Adhesion);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
