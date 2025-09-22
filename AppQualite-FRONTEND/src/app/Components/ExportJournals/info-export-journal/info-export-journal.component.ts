import { Component, OnInit, Output } from '@angular/core';
import { ElementRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ServService } from "../../../Services/serv.service";
import { Iservice } from "../../../Services/Interfaces/iservice";
import { JournalExportExcelService } from 'src/app/Services/journal-export-excel.service';
import { JournalAmeliorationService } from 'src/app/Services/journal-amelioration.service';
import { IImprovementJournal } from 'src/app/Services/Interfaces/iimprovementjournal';
import { EventEmitter } from '@angular/core';
import { NotificationService } from 'src/app/Services/notification.service';
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE} from '../../../Roles';
import {ROLES_UTILISATEUR} from "../../../Roles";
import { RoleService } from 'src/app/Services/role.service';
import { AuthService } from 'src/app/Auth/services/auth.service';
@Component({
  selector: 'app-info-export-journal',
  templateUrl: './info-export-journal.component.html',
  styleUrls: ['./info-export-journal.component.css']
})
export class InfoExportJournalComponent implements OnInit {

  code = 'PL-8575-DR';
  version = '01';
  date = '22/01/2025';

  headers = ['ID', 'N° de laction', 'ANNEE', 'Num Processus Concernée', 'Source de la non-conformité',
    'Date de détection  de la  non-conformité / de recommandation d amalioration',
    'description de la non-conformité Ou recommandation',
    'Cause/Conséquences :',
    'Actions (curative, corrective et par rapport aux NC similaires)',
    'Responsable',
    'Date prévue de réalisation',
    'Date début daction',
    'Date fin daction',
    'Action Efficace (Oui/Non)',
    'Déclenchement nouvelle action corrective N°',
    'nécessitée de modifier les risques'
  ];

  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
@Output() deleteEffectue = new EventEmitter<void>();
  fileName = 'Journal_Amelioration_' + this.date.replace(/\//g, '_');
  myFormAdd: FormGroup;
  services: Iservice[] = [];
  annees: number[] = [];
  journals: IImprovementJournal[] = [];
  allNonConformitiesSources: string[] = [];
currentUserServiceId: string;
  constructor(
    private formBuilder: FormBuilder,
    private servService: ServService,
    private journalExportExcelService: JournalExportExcelService,
    private journalAmeliorationService: JournalAmeliorationService,
    private notifyService : NotificationService,
    private roleService: RoleService,
       private authService: AuthService,
  ) { }
   getFiltredServices(): any[] {
    if(this.hasRoleGroup(this.ROLES_ADMIN_QUALITE)) {
      return this.services;
    }
    if(this.hasRoleGroup(this.ROLES_UTILISATEUR)) {
      this.services = this.services.filter(service => service.libelle === this.currentUserServiceId);
      return this.services;
     
    }
    return [];
}
  ngOnInit(): void {
    const currentYear = new Date().getFullYear();
    for (let y = currentYear; y >= 2000; y--) {
      this.annees.push(y);
    }

    this.initForm();

    this.servService.getAll().subscribe(data => {
      this.services = data;
    });
      const currentUser = this.authService.getCurrentUser();
  this.currentUserServiceId = currentUser?.service?.libelle;
  }

  private initForm() {
    this.myFormAdd = this.formBuilder.group({
      annee: [null, Validators.required],
      service: [null, Validators.required]
    });
  }

  async exportExcel() {
    
    const annee = this.myFormAdd.value.annee;
    const serviceObj = this.myFormAdd.value.service;

    if (!annee || !serviceObj?.libelle) {
      console.error("⚠️ Année ou service manquant");
      return;
    }
    const serviceName = serviceObj.libelle;

this.journalAmeliorationService.getAllNonConformitySource().subscribe({
      next: (sources) => {
        this.allNonConformitiesSources = sources;
        console.log('📥 Sources de non-conformités récupérées :', this.allNonConformitiesSources);
      },
      error: (err) => {
        console.error("❌ Erreur lors de la récupération des sources de non-conformités :", err);
        this.notifyService.showError("Échec de la récupération des sources de non-conformités.", "Erreur");
      }
    });


    
    this.journalAmeliorationService.getJournalByAnneAndService(annee, serviceName).subscribe({
      next: async (data) => {
        this.journals = data;
        console.log('📥 Journaux reçus :', this.journals);

        if (!data || data.length === 0) {
          console.warn("Aucune donnée à exporter.");
          return;
        }

        try {
          await this.journalExportExcelService.exportJoiurnalExcel(
            this.journals,
            this.fileName,
            this.code,
            this.version,
            this.date,
            serviceName,
            this.headers,
            this.allNonConformitiesSources
          );
          console.log('✅ Export Excel terminé avec succès');
           this.notifyService.showSuccess("Les journaux d'amélioration ont été exportés avec succès.", "Exportation");
            this.closebutton.nativeElement.click();
        this.deleteEffectue.emit();
          // 🔁 Réinitialiser les champs du formulaire après export
        this.myFormAdd.reset();
        } catch (error) {
          console.error('❌ Erreur lors de l’export Excel :', error);
          this.notifyService.showError(
            "Échec de l'exportation des journaux. Veuillez réessayer.",
  "Erreur"
          );
        }
      },
      error: (err) => {
        console.error("❌ Erreur API :", err);
        
      }
     
    });
      this.myFormAdd.reset();
  }

  loadJournals(annee: number, service: string): void {
    if (!annee || !service) {
      console.error("⚠️ Paramètres invalides pour la récupération des journaux");
      return;
    }

    this.journalAmeliorationService.getJournalByAnneAndService(annee, service).subscribe({
      next: (data) => {
        this.journals = data;
        console.log('📥 Données reçues pour affichage :', data);
      },
      error: (error) => {
        console.error('❌ Erreur lors de la récupération des journaux :', error);
      }
    });
  }
 hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }
  onMaterialGroupChange($event: Event) { }

  onValueChangeService($event: any) { }
   protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
        protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
}
