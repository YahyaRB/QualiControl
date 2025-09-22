import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListeValeurIndicateursComponent } from './liste-valeur-indicateurs.component';

describe('ListeValeurIndicateursComponent', () => {
  let component: ListeValeurIndicateursComponent;
  let fixture: ComponentFixture<ListeValeurIndicateursComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ListeValeurIndicateursComponent]
    });
    fixture = TestBed.createComponent(ListeValeurIndicateursComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
