import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoExportPdfIndicateurComponent } from './info-export-pdf-indicateur.component';

describe('InfoExportPdfIndicateurComponent', () => {
  let component: InfoExportPdfIndicateurComponent;
  let fixture: ComponentFixture<InfoExportPdfIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InfoExportPdfIndicateurComponent]
    });
    fixture = TestBed.createComponent(InfoExportPdfIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
