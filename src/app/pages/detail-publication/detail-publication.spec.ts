import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailPublication } from './detail-publication';

describe('DetailPublication', () => {
  let component: DetailPublication;
  let fixture: ComponentFixture<DetailPublication>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailPublication],
    }).compileComponents();

    fixture = TestBed.createComponent(DetailPublication);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
