import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateJournalAmeliorationComponent } from './update-journal-amelioration.component';

describe('UpdateJournalAmeliorationComponent', () => {
  let component: UpdateJournalAmeliorationComponent;
  let fixture: ComponentFixture<UpdateJournalAmeliorationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UpdateJournalAmeliorationComponent]
    });
    fixture = TestBed.createComponent(UpdateJournalAmeliorationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
