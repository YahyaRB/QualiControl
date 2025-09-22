import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoExportIndicateurComponent } from './info-export-indicateur.component';

describe('InfoExportIndicateurComponent', () => {
  let component: InfoExportIndicateurComponent;
  let fixture: ComponentFixture<InfoExportIndicateurComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InfoExportIndicateurComponent]
    });
    fixture = TestBed.createComponent(InfoExportIndicateurComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
