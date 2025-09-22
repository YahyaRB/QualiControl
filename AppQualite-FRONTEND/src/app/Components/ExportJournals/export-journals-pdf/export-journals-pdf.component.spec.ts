import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportJournalsPdfComponent } from './export-journals-pdf.component';

describe('ExportJournalsPdfComponent', () => {
  let component: ExportJournalsPdfComponent;
  let fixture: ComponentFixture<ExportJournalsPdfComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExportJournalsPdfComponent]
    });
    fixture = TestBed.createComponent(ExportJournalsPdfComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
