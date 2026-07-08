import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CarteMembre } from './carte-membre';

describe('CarteMembre', () => {
  let component: CarteMembre;
  let fixture: ComponentFixture<CarteMembre>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarteMembre],
    }).compileComponents();

    fixture = TestBed.createComponent(CarteMembre);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
