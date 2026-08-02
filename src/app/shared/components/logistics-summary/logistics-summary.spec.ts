import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticsSummary } from './logistics-summary';

describe('LogisticsSummary', () => {
  let component: LogisticsSummary;
  let fixture: ComponentFixture<LogisticsSummary>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LogisticsSummary],
    }).compileComponents();

    fixture = TestBed.createComponent(LogisticsSummary);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
