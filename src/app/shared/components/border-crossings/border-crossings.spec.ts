import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BorderCrossings } from './border-crossings';

describe('BorderCrossings', () => {
  let component: BorderCrossings;
  let fixture: ComponentFixture<BorderCrossings>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BorderCrossings],
    }).compileComponents();

    fixture = TestBed.createComponent(BorderCrossings);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
