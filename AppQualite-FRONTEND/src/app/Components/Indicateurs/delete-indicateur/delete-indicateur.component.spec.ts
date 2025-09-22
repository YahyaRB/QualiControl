import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteIndicateurComponent } from './delete-indicateur.component';

describe('DeleteIndicateurComponent', () => {
  let component: DeleteIndicateurComponent;
  let fixture: ComponentFixture<DeleteIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DeleteIndicateurComponent]
    });
    fixture = TestBed.createComponent(DeleteIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
