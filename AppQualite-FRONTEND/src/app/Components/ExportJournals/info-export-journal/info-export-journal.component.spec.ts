import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoExportJournalComponent } from './info-export-journal.component';

describe('InfoExportJournalComponent', () => {
  let component: InfoExportJournalComponent;
  let fixture: ComponentFixture<InfoExportJournalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InfoExportJournalComponent]
    });
    fixture = TestBed.createComponent(InfoExportJournalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
