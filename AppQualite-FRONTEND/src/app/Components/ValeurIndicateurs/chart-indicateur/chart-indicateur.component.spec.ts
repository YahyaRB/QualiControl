import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChartIndicateurComponent } from './chart-indicateur.component';

describe('ChartIndicateurComponent', () => {
  let component: ChartIndicateurComponent;
  let fixture: ComponentFixture<ChartIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChartIndicateurComponent]
    });
    fixture = TestBed.createComponent(ChartIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
