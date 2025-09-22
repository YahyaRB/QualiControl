import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteValeurIndicateurComponent } from './delete-valeur-indicateur.component';

describe('DeleteValeurIndicateurComponent', () => {
  let component: DeleteValeurIndicateurComponent;
  let fixture: ComponentFixture<DeleteValeurIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DeleteValeurIndicateurComponent]
    });
    fixture = TestBed.createComponent(DeleteValeurIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
