import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExportAllJournalComponent } from './export-all-journal.component';

describe('ExportAllJournalComponent', () => {
  let component: ExportAllJournalComponent;
  let fixture: ComponentFixture<ExportAllJournalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ExportAllJournalComponent]
    });
    fixture = TestBed.createComponent(ExportAllJournalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
