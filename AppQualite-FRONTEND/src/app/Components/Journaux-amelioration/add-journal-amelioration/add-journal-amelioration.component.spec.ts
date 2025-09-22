import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddJournalAmeliorationComponent } from './add-journal-amelioration.component';

describe('AddJournalAmeliorationComponent', () => {
  let component: AddJournalAmeliorationComponent;
  let fixture: ComponentFixture<AddJournalAmeliorationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddJournalAmeliorationComponent]
    });
    fixture = TestBed.createComponent(AddJournalAmeliorationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
