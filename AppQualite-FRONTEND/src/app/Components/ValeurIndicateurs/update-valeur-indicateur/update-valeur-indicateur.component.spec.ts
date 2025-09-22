import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateValeurIndicateurComponent } from './update-valeur-indicateur.component';

describe('UpdateValeurIndicateurComponent', () => {
  let component: UpdateValeurIndicateurComponent;
  let fixture: ComponentFixture<UpdateValeurIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UpdateValeurIndicateurComponent]
    });
    fixture = TestBed.createComponent(UpdateValeurIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
