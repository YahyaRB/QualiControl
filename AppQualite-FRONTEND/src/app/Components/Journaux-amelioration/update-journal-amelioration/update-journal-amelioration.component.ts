import { Component, OnChanges, OnInit } from '@angular/core';
import { ViewChild, Output, Input } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { IImprovementJournal } from 'src/app/Services/Interfaces/iimprovementjournal';
import { Iservice } from 'src/app/Services/Interfaces/iservice';
import { FormGroup } from '@angular/forms';
import { FormBuilder, Validators } from '@angular/forms';
import { JournalAmeliorationService } from 'src/app/Services/journal-amelioration.service';
import { NotificationService } from 'src/app/Services/notification.service';
import { SimpleChanges } from '@angular/core';
import { take } from 'rxjs';
@Component({
  selector: 'app-update-journal-amelioration',
  templateUrl: './update-journal-amelioration.component.html',
  styleUrls: ['./update-journal-amelioration.component.css']
})
export class UpdateJournalAmeliorationComponent implements OnInit, OnChanges {
  @ViewChild('closebutton') closebutton;
    @Output() updateEffectue = new EventEmitter<void>();
  
     @Input()
  journalSelected:IImprovementJournal = null;
    @Input()
    listeServices: Iservice[] = [];
    myFormUpdate:FormGroup;
    allNonConformitySource: string[] = [];
     allActionTypes: string[] = [];
    services: Iservice[] = [];
  years: number[] = [];
  actionEffecace: string[] = ['OUI', 'NON']
    constructor(private formBuilder: FormBuilder,
      private journalAmeliorationService: JournalAmeliorationService,
      private notifyService: NotificationService

    ) {}
    ngOnChanges(changes: SimpleChanges): void {
  if (changes['journalSelected'] && this.journalSelected) {
    if (!this.myFormUpdate) {
      
      this.initmyFormUpdate();
    } else {
     
      this.myFormUpdate.patchValue({
        year: this.journalSelected.year,
        source: this.journalSelected.source,
        detectionDate: this.journalSelected.detectionDate,
        description: this.journalSelected.description,
        cause: this.journalSelected.cause,
        actions: this.journalSelected.actions,
        actionType: this.journalSelected.actionType,
        responsible: this.journalSelected.responsible,
        plannedDate: this.journalSelected.plannedDate,
        startDate: this.journalSelected.startDate,
        endDate: this.journalSelected.endDate,
        effective: this.journalSelected.effective,
        triggeredAction: this.journalSelected.triggeredAction,
        riskChange: this.journalSelected.riskChange,
        serviceLibelle: this.journalSelected.serviceLibelle,
        idJournal: this.journalSelected.id,
        actionNumber: this.journalSelected.actionNumber
      });
    }
  }
}
    ngOnInit(): void {
       this.initmyFormUpdate();
      const currentYear = new Date().getFullYear();
      for (let year = currentYear; year >= 1950; year--) {
        this.years.push(year);
    }
           this.journalAmeliorationService.getAllNonConformitySource().pipe(
    ).subscribe({
      next: (data) => {
        this.allNonConformitySource = data;
       
        console.log('Non-conformity sources fetched successfully:', this.allNonConformitySource);
       
      },
      error: (error) => {
        console.error('Error fetching non-conformity sources:', error);
      }
    });
     this.journalAmeliorationService.getAllActionTypes().pipe(
    ).subscribe({
      next: (data) => {
        this.allActionTypes = data;
       
        console.log('Action types fetched successfully:', this.allActionTypes);
       
      },
      error: (error) => {
        console.error('Error fetching non-Action types :', error);
      }
    });

      this.journalAmeliorationService.getAllServices().pipe(
        take(1)
      ).subscribe({
        next: (data) => {
          this.services = data;
          console.log('Services fetched successfully:', this.services);
        },
        error: (error) => {
          console.error('Error fetching services:', error);
        }
      });
    }
     private initmyFormUpdate() {
        this.myFormUpdate = this.formBuilder.group({
          idJournal: ['', Validators.required],
          actionNumber: ['', Validators.required],
          year: ['', Validators.required],
          // year: [this.journalSelected?.year],
          source:[[], Validators.required],
          detectionDate: ['', Validators.required],
          description: ['', Validators.required],
          cause: ['', Validators.required],
          actions: ['', Validators.required],
          actionType: ['', Validators.required],
          responsible: ['', Validators.required],
          plannedDate: ['', Validators.required],
          startDate: ['', Validators.required],
          endDate: ['', Validators.required],
          effective: ['', Validators.required],
          triggeredAction: ['', Validators.required],
          riskChange: ['', Validators.required],
          serviceLibelle: ['', Validators.required],
        });
      }
  onUpdate(){
       console.log("Méthode onUpdate appelée");
          const { idJournal,actionNumber,year,source,detectionDate,description,cause,actions,actionType, responsible,plannedDate,startDate,endDate,triggeredAction,effective,  riskChange, serviceLibelle
 } = this.myFormUpdate.value;
      const payload = {
        idJournal,
        actionNumber,
        year,
        source,
        detectionDate,
        description,
        cause,
        actions,
        actionType,
        responsible,
        plannedDate,
        startDate,
        endDate,
        effective,
        triggeredAction,
        riskChange,
        serviceLibelle
      };
console.log('Updated journal to be sent:', payload);
  this.journalAmeliorationService.updateJournalAmelioration(payload.idJournal,payload).pipe(
        take(1)
      ).subscribe({
  next: (response) => {
    this.notifyService.showSuccess('Journal modifié avec succès !', 'Ajout');
    this.initmyFormUpdate();
    
      this.updateEffectue.emit();
      this.closebutton.nativeElement.click();
    
  },
  error: (err) => {
    this.notifyService.showError('Erreur lors de la modification', 'Erreur');
    console.error(err);
  }
});
  }
  onSelectionChange() {}
  onValueChangeService(event: any) {
    // Handle the value change for service selection
  }
}
