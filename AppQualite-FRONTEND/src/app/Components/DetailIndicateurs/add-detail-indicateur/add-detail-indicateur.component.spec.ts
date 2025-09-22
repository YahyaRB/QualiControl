import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddDetailIndicateurComponent } from './add-detail-indicateur.component';

describe('AddDetailIndicateurComponent', () => {
  let component: AddDetailIndicateurComponent;
  let fixture: ComponentFixture<AddDetailIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AddDetailIndicateurComponent]
    });
    fixture = TestBed.createComponent(AddDetailIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
