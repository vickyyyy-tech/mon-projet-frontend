import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaqDetail } from './faq-detail';

describe('FaqDetail', () => {
  let component: FaqDetail;
  let fixture: ComponentFixture<FaqDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaqDetail],
    }).compileComponents();

    fixture = TestBed.createComponent(FaqDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
