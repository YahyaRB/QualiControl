import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateDetailIndicateurComponent } from './update-detail-indicateur.component';

describe('UpdateDetailIndicateurComponent', () => {
  let component: UpdateDetailIndicateurComponent;
  let fixture: ComponentFixture<UpdateDetailIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UpdateDetailIndicateurComponent]
    });
    fixture = TestBed.createComponent(UpdateDetailIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
