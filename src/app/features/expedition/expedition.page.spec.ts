import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExpeditionPage } from './expedition.page';

describe('ExpeditionPage', () => {
  let component: ExpeditionPage;
  let fixture: ComponentFixture<ExpeditionPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExpeditionPage],
    }).compileComponents();

    fixture = TestBed.createComponent(ExpeditionPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
