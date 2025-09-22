import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoExportIndicateurPdfComponent } from './info-export-indicateur-pdf.component';

describe('InfoExportIndicateurPdfComponent', () => {
  let component: InfoExportIndicateurPdfComponent;
  let fixture: ComponentFixture<InfoExportIndicateurPdfComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InfoExportIndicateurPdfComponent]
    });
    fixture = TestBed.createComponent(InfoExportIndicateurPdfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
