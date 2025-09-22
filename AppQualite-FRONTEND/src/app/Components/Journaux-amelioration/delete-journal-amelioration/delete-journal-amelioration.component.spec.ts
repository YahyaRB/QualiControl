import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteJournalAmeliorationComponent } from './delete-journal-amelioration.component';

describe('DeleteJournalAmeliorationComponent', () => {
  let component: DeleteJournalAmeliorationComponent;
  let fixture: ComponentFixture<DeleteJournalAmeliorationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DeleteJournalAmeliorationComponent]
    });
    fixture = TestBed.createComponent(DeleteJournalAmeliorationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
