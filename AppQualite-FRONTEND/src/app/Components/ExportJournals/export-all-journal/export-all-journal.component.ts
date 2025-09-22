import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { JournalAmeliorationService } from 'src/app/Services/journal-amelioration.service';
import { NotificationService } from 'src/app/Services/notification.service';  
import { ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { IImprovementJournal } from 'src/app/Services/Interfaces/iimprovementjournal';
import { data } from 'jquery';
import { ExportAllJornalsYearBetweenService } from 'src/app/Services/export-all-jornals-year-between.service';
import { ROLES_ADMIN_QUALITE, ROLES_UTILISATEUR } from 'src/app/Roles';
import { AuthService } from 'src/app/Auth/services/auth.service';
import { RoleService } from 'src/app/Services/role.service';
@Component({
  selector: 'app-export-all-journal',
  templateUrl: './export-all-journal.component.html',
  styleUrls: ['./export-all-journal.component.css']
})
export class ExportAllJournalComponent implements OnInit{
    @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
  @Output() deleteEffectue = new EventEmitter<void>();
  annees: number[] = [];
    myFormAdd: FormGroup;
    journals: IImprovementJournal[] = [];
     allNonConformitiesSources: string[] = [];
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
   currentUserServiceId: string;
  constructor(
      private formBuilder: FormBuilder,
        private journalAmeliorationService: JournalAmeliorationService,
        private notifyService : NotificationService,
        private allJornalsExportion: ExportAllJornalsYearBetweenService,
        private authService: AuthService,
        private roleService: RoleService
  ) {
      
   }
  ngOnInit(): void {
    // Initialization logic if needed
    const currentYear = new Date().getFullYear();
    // for (let y = currentYear; y >= 2000; y--) {
    //   this.annees.push(y);
    // }
for (let y = 2020; y <= currentYear; y++) {
  this.annees.push(y);
}
    this.initForm();
const currentUser = this.authService.getCurrentUser();
  this.currentUserServiceId = currentUser?.service?.libelle;
  }
   private initForm() {
      this.myFormAdd = this.formBuilder.group({
        startDate: [null, Validators.required],
        endDate: [null, Validators.required]
      });
    }
 
async  exportAllJournalsExcel() {
    
        const fileName = 'Journal_Amelioration_' + this.myFormAdd.value.startDate+"_"+ this.myFormAdd.value.endDate;
        const date = this.myFormAdd.value.startDate+"_"+ this.myFormAdd.value.endDate;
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


        // Récupérer les journaux entre les années sélectionnées

        this.journalAmeliorationService.getJournalsByDateBetween(this.myFormAdd.value.startDate, this.myFormAdd.value.endDate).subscribe({
          next: async (data) =>{
            this.journals = data;
            this.journals = this.getFilteredPosts()
            console.log('Journals between '+this.myFormAdd.value.startDate+' and '+this.myFormAdd.value.endDate+' fetched successfully:', this.journals);
               if (!data || data.length === 0) {
          console.warn("Aucune donnée à exporter.");
          return;
        }
          try {
          await this.allJornalsExportion.exportJournalsExcel(
            this.journals,
            fileName,
            date,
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
     
          error: (err) =>{
            console.error('Error fetching journals:', err);
            this.notifyService.showError("Erreur lors de la récupération des journaux", "Erreur");
          }
        })
     
  }
   getFilteredPosts(): any[] {
  // Si l'utilisateur est admin, on retourne tous les indicateurs
  if (this.hasRoleGroup(this.ROLES_ADMIN_QUALITE)) {
    return this.journals;
  }

  // Si c'est un simple utilisateur, on filtre les indicateurs de son service
  if (this.hasRoleGroup(this.ROLES_UTILISATEUR)) {
    return this.journals.filter(post => post.serviceLibelle === this.currentUserServiceId);
  }

  // Par défaut, on retourne rien ou un tableau vide
  return [];
}

 hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  onMaterialGroupChange($event: Event) { }

  onValueChangeService($event: any) { }
   protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
     protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
}
