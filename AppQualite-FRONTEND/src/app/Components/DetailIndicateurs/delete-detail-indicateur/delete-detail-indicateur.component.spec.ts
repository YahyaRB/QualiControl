import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteDetailIndicateurComponent } from './delete-detail-indicateur.component';

describe('DeleteDetailIndicateurComponent', () => {
  let component: DeleteDetailIndicateurComponent;
  let fixture: ComponentFixture<DeleteDetailIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DeleteDetailIndicateurComponent]
    });
    fixture = TestBed.createComponent(DeleteDetailIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
