import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ElementRef, ViewChild } from '@angular/core';
import { Iservice } from 'src/app/Services/Interfaces/iservice';
import { Iindicateur } from 'src/app/Services/Interfaces/iindicateur';
import { ServService } from 'src/app/Services/serv.service';
import { IndicateurService } from 'src/app/Services/indicateur.service';
import { ValeurindicateurService } from 'src/app/Services/valeurindicateur.service';
import { DetailindicateurService } from 'src/app/Services/detailindicateur.service';
import { ExportIndicateursService } from 'src/app/Services/export-indicateurs.service';
import { ExportIndicateursServicePDF } from 'src/app/Services/export-single-service-pdf.service';
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE} from '../../../Roles';
import {ROLES_UTILISATEUR} from "../../../Roles";
import { RoleService } from 'src/app/Services/role.service';
import { AuthService } from 'src/app/Auth/services/auth.service';
@Component({
  selector: 'app-info-export-pdf-indicateur',
  templateUrl: './info-export-pdf-indicateur.component.html',
  styleUrls: ['./info-export-pdf-indicateur.component.css']
})
export class InfoExportPdfIndicateurComponent {
   @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
  
    myFormAdd: FormGroup;
    services : Iservice[]=[];
    annees: number[] = [];
    indicateurs : Iindicateur[]=[];
    currentUserServiceId: string;
    // @Input()typeExport:string;
  
    constructor(
      private formBuilder: FormBuilder,
      private servService : ServService,
      private indicateurService:IndicateurService,
      private valeurService:ValeurindicateurService,
      private detailService:DetailindicateurService,
      private exportService:ExportIndicateursService,
      private exportIndicateursServicePDF:ExportIndicateursServicePDF,
       private roleService: RoleService,
          private authService: AuthService
    ) {
      this.servService.getAll().subscribe(data=>
          this.services=data
      );
    }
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
      this.initmyForm();
      const currentUser = this.authService.getCurrentUser();
  this.currentUserServiceId = currentUser?.service?.libelle;
    }
  
    private initmyForm() {
      this.myFormAdd = this.formBuilder.group({
        annee: [[], Validators.required],
        service: [[], Validators.required],
  
      });
    }
  
  
  
    exportPDF() {
       const formValue = this.myFormAdd.value;

  // Vérification du formulaire
  if (!formValue.service?.id || !formValue.annee) {
    console.error('Service ou année non sélectionné(e)');
    return;
  }

  const serviceId = formValue.service.id;
  const annee = formValue.annee;
  const serviceNom = formValue.service.libelle;

  // Étape 1 : récupérer les indicateurs du service sélectionné
  this.indicateurService.getByServiceId(serviceId).subscribe({
    next: indicateurs => {
      if (indicateurs.length === 0) {
        console.warn('Aucun indicateur trouvé pour ce service');
        return;
      }

      const indicateurIds = indicateurs.map(i => i.id);

      // Étape 2 : récupérer les valeurs des indicateurs
      this.valeurService.getByAnneeAndIndicateurIds(annee, indicateurIds).subscribe({
        next: valeurs => {
          // Étape 3 : récupérer les détails des indicateurs
          this.detailService.getByAnneeAndIndicateurIds(annee, indicateurIds).subscribe({
            next: details => {
              // Étape 4 : exporter avec les données récupérées (en PDF)
              this.exportIndicateursServicePDF.exportSingleServicePDF(
                serviceNom,
                annee,
                indicateurs,
                valeurs,
                details
              );
            },
            error: err => {
              console.error('Erreur lors de la récupération des détails', err);
            }
          });
        },
        error: err => {
          console.error('Erreur lors de la récupération des valeurs', err);
        }
      });
    },
    error: err => {
      console.error('Erreur lors de la récupération des indicateurs', err);
    }
  });
    }
  
  
  
  hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }
  
  
  
    onMaterialGroupChange($event: Event) {
  
    }
  
    onValueChangeService($event: any) {
  
    }
      protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
            protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
}
