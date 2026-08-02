import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CountryDetailPage } from './country-detail.page';

describe('CountryDetailPage', () => {
  let component: CountryDetailPage;
  let fixture: ComponentFixture<CountryDetailPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CountryDetailPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CountryDetailPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
