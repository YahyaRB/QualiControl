import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { JournalAmeliorationService } from 'src/app/Services/journal-amelioration.service';
import { ElementRef } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { ViewChild } from '@angular/core';
import { Output } from '@angular/core';
import { Input } from '@angular/core';
import { Iservice } from 'src/app/Services/Interfaces/iservice';
import { NotificationService } from 'src/app/Services/notification.service';
import Stepper from 'bs-stepper';
import { switchMap, take } from 'rxjs';
import { get } from 'jquery';
import { ServService } from 'src/app/Services/serv.service';
@Component({
  selector: 'app-add-journal-amelioration',
  templateUrl: './add-journal-amelioration.component.html',
  styleUrls: ['./add-journal-amelioration.component.css']
})
export class AddJournalAmeliorationComponent implements OnInit{
  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
    @Output() ajoutEffectue = new EventEmitter<void>();
    @Input() listeServices: Iservice[] = [];

    myFormAdd: FormGroup;

  allNonConformitySource: string[] = [];
  allActionTypes: string[] = [];
  services: Iservice[] = [];
    years: number[] = [];
  actionEfficace: string[] = ['OUI', 'NON']
  
    constructor(
      private notifyService: NotificationService,
    private journalAmeliorationService: JournalAmeliorationService,
      private formBuilder: FormBuilder,
      private servService: ServService
  
    ) {}
  
    ngOnInit(): void {
      this.initmyForm();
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

    this.journalAmeliorationService.getAllServices().pipe().subscribe({
      next: (data) => {
        this.services = data;
        console.log('Services fetched successfully:', this.services);
        // this.notifyService.showSuccess('Services fetched successfully', 'Success');
      },
      error: (error) => {
        console.error('Error fetching services:', error);
        this.notifyService.showError('Error fetching services', 'Error');
      }
    })
   
    }
  
    private initmyForm() {
      this.myFormAdd = this.formBuilder.group({
        year: ['', Validators.required],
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
  
    onAddValeur(): void {
      if (this.myFormAdd.invalid) { return; }
  
      const { year,source,detectionDate,description,cause,actions,actionType,responsible,plannedDate,startDate,endDate,triggeredAction,effective,  riskChange, serviceLibelle
 } = this.myFormAdd.value;
      const payload = {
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
  
      this.journalAmeliorationService.addJournalAmelioration(serviceLibelle,payload).pipe(
        take(1)
      ).subscribe({
  next: (response) => {
    this.notifyService.showSuccess('Journal ajoutée avec succès !', 'Ajout');
    this.initmyForm();
    
      this.ajoutEffectue.emit();
      this.closebutton.nativeElement.click();
    
  },
  error: (err) => {
    this.notifyService.showError('Erreur lors de l\'ajout', 'Erreur');
    console.error(err);
  }
});
console.log('Payload to be sent:', payload);
  
     
    
    }
  
 
   
  
    onMaterialGroupChange($event: Event) {
  
    }
  
    onValueChangeService(newValue) {
      if(this.myFormAdd.value.service){
      }
  
    }
    onSelectionChange(): void {
     const annee = this.myFormAdd.get('annee')?.value;
     const service = this.myFormAdd.get('serviceLibelle')?.value;
     const source = this.myFormAdd.get('source')?.value;
     const action = this.myFormAdd.get('actionEff')?.value;
     const actionType = this.myFormAdd.get('actionType')?.value;
    }
  

  }