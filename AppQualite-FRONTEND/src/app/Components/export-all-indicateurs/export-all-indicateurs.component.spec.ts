import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportAllIndicateursComponent } from './export-all-indicateurs.component';

describe('ExportAllIndicateursComponent', () => {
  let component: ExportAllIndicateursComponent;
  let fixture: ComponentFixture<ExportAllIndicateursComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExportAllIndicateursComponent]
    });
    fixture = TestBed.createComponent(ExportAllIndicateursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
