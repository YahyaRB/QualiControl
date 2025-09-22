import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeDetailIndicateursComponent } from './liste-detail-indicateurs.component';

describe('ListeDetailIndicateursComponent', () => {
  let component: ListeDetailIndicateursComponent;
  let fixture: ComponentFixture<ListeDetailIndicateursComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ListeDetailIndicateursComponent]
    });
    fixture = TestBed.createComponent(ListeDetailIndicateursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
