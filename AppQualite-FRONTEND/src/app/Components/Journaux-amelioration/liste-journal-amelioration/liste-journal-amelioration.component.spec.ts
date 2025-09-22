import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeJournalAmeliorationComponent } from './liste-journal-amelioration.component';

describe('ListeJournalAmeliorationComponent', () => {
  let component: ListeJournalAmeliorationComponent;
  let fixture: ComponentFixture<ListeJournalAmeliorationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ListeJournalAmeliorationComponent]
    });
    fixture = TestBed.createComponent(ListeJournalAmeliorationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
