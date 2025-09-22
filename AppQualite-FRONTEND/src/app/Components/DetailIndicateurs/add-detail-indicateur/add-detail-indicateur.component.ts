import {Component, Input, OnInit, ViewChild, ElementRef, Output, EventEmitter, ComponentFactoryResolver} from '@angular/core';
import { Irole } from '../../../Services/Interfaces/irole';
import { UtilisateurService } from '../../../Services/utilisateur.service';
import { Iuser } from '../../../Services/Interfaces/iuser';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../Services/notification.service';
import {ROLES_UTILISATEUR, ROLES_ALL} from '../../../Roles';
import { RoleService } from '../../../Services/role.service';
import { Iservice } from '../../../Services/Interfaces/iservice';
import {EMPTY, forkJoin, switchMap, take} from 'rxjs';
import {ServService} from "../../../Services/serv.service";
import {IndicateurService} from "../../../Services/indicateur.service";
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {ListeDetailIndicateursComponent} from "../liste-detail-indicateurs/liste-detail-indicateurs.component";
import {DetailindicateurService} from "../../../Services/detailindicateur.service";
import {DatePipe} from "@angular/common";
import {Idetailindicateur} from "../../../Services/Interfaces/idetailindicateur";
import {ValeurindicateurService} from "../../../Services/valeurindicateur.service";
import { AuthService } from 'src/app/Auth/services/auth.service';
import { event } from 'jquery';


@Component({
  selector: 'app-add-detail-indicateur',
  templateUrl: './add-detail-indicateur.component.html',
  styleUrls: ['./add-detail-indicateur.component.css'],
  providers:[DatePipe]
})
export class AddDetailIndicateurComponent  implements OnInit {
  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
  @Output() ajoutEffectue = new EventEmitter<void>();
  @Input() listeServices: Iservice[] = [];
  @Input() listeDetailIndicateurs: Idetailindicateur[] = [];
  myFormAdd: FormGroup;
  indicateur: Iindicateur;
  dateToday:Date;
  listeIndicateurs: Iindicateur[] = [];
currentUserServiceId: string;
services: Iservice[] = [];
currentYear = new Date().getFullYear();
availableYears: number[] = [];
  constructor(
    private notifyService: NotificationService,
    private DetailIndicateurC: ListeDetailIndicateursComponent,
    private valeurIndicateurService:ValeurindicateurService,
    private indicateurService:IndicateurService,
    private detailIndicateurService:DetailindicateurService,
    private formBuilder: FormBuilder,
    private roleService: RoleService,
    private authService: AuthService
  ) {}
getFiltredServices(): any[] {
    if(this.hasRoleGroup(this.ROLES_ALL)) {
      return this.listeServices;
    }
    if(this.hasRoleGroup(this.ROLES_UTILISATEUR)) {
      this.services = this.listeServices.filter(service => service.libelle === this.currentUserServiceId);
      return this.services;

    }
    return [];
}
  ngOnInit(): void {
    this.initmyForm();
    this.myFormAdd.get('dateDetail')?.valueChanges.subscribe(() => {
    this.normalizeDateDetail();
  });

  // this.myFormAdd.get('indicateur')?.valueChanges.subscribe(() => {
  //   this.normalizeDateDetail();
  // });
  //   this.myFormAdd.get('indicateur')?.valueChanges.subscribe(indic => {
  //     // Si le nouvel indicateur est Mensuel et dateDetail vide, mettre la date du mois courant
  //     if(indic?.periodicite === 'Mensuel' && !this.myFormAdd.get('dateDetail')?.value){
  //       const now = new Date();
  //       const monthStr = now.getMonth() + 1 < 10 ? '0' + (now.getMonth() + 1) : now.getMonth() + 1;
  //       this.myFormAdd.get('dateDetail')?.setValue(`${now.getFullYear()}-${monthStr}`);
  //     }
  //     this.normalizeDateDetail();
  //   });
    this.myFormAdd.get('indicateur')?.valueChanges.subscribe(indic => {
      const dateDetailCtrl = this.myFormAdd.get('dateDetail');
      if(indic?.periodicite === 'Mensuel' && !dateDetailCtrl?.value){
        const now = new Date();
        const monthStr = (now.getMonth() + 1).toString().padStart(2,'0');
        dateDetailCtrl?.setValue(`${now.getFullYear()}-${monthStr}`);
      }
      this.normalizeDateDetail();
    });


    // 🔹 Nouveau : quand l'année change
    // this.myFormAdd.get('annee')?.valueChanges.subscribe(year => {
    //   const indic = this.myFormAdd.get('indicateur')?.value;
    //   if (indic?.periodicite === 'Mensuel') {
    //     this.myFormAdd.get('dateDetail')?.setValue(this.getCurrentMonthString(year));
    //   }
    // });
    this.myFormAdd.get('annee')?.valueChanges.subscribe(selectedYear => {
      const dateDetailCtrl = this.myFormAdd.get('dateDetail');
      const indic = this.myFormAdd.get('indicateur')?.value;
      // Mettre à jour uniquement si périodicité Mensuel ET si l'utilisateur n'a pas déjà choisi un mois
      if(indic?.periodicite === 'Mensuel' && dateDetailCtrl?.value){
        const parts = dateDetailCtrl.value.split('-');
        const currentMonth = parts[1];
        dateDetailCtrl.setValue(`${selectedYear}-${currentMonth}`);
      }
      if(indic?.periodicite === 'Annuelle'){
        dateDetailCtrl.setValue(selectedYear);
      }
    });

    this.dateToday = new Date;
    const currentUser = this.authService.getCurrentUser();
  this.currentUserServiceId = currentUser?.service?.libelle;

    const startYear = 2010;
  const endYear = this.currentYear;
  this.availableYears = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i).reverse();

  }
  normalizeDateDetail(): void {
  const periodicite = this.myFormAdd.get('indicateur')?.value?.periodicite;
  const dateDetail = this.myFormAdd.get('dateDetail')?.value;
    const selectedYear = this.myFormAdd.get('annee')?.value;

    // if (!periodicite || !dateDetail) return;
    if (!periodicite) return;
    let mois: number;
    let annee: number = selectedYear;

  if (periodicite === 'Mensuel') {
    if(dateDetail) {
      const parts = dateDetail.split('-');
      // annee = parseInt(parts[0], 10);
      const monthPart = parts[1];
      mois = parseInt(monthPart, 10); // Ex: "2025-03" => 3
    }
  }
  else if (periodicite === 'Trimestriel') {

    const [quarter, year] = dateDetail.split('-');
  // annee = parseInt(year, 10);
  const quarterMap: any = { Q1: 1, Q2: 2, Q3: 3, Q4: 4 };
  mois = quarterMap[quarter];
  }
  else if (periodicite === 'Semestriel') {

      const [semester, year] = dateDetail.split('-');
  // annee = parseInt(year, 10);
  const semMap: any = { S1: 1, S2: 2 };
  mois = semMap[semester];
  }
  else if (periodicite === 'Annuelle') {
    // Format: 2025
    //   annee = parseInt(dateDetail, 10);
    mois = 1; // ou tu peux stocker toute l'année dans un autre champ
  }

  // Maintenant, tu peux stocker "mois" dans le formulaire ou dans une variable à part
  this.myFormAdd.get('mois')?.setValue(mois);
  this.myFormAdd.get('annee')?.setValue(annee);
}

  private initmyForm() {
    this.myFormAdd = this.formBuilder.group({
      indicateur: [null, Validators.required],
      dateDetail:['', Validators.required],
       mois: [null],
       annee: [null],
      // periode:['', Validators.required],
      valeur: ['', Validators.required],
      donneesCalcule: ['', Validators.required],
      service: [[], Validators.required],
    });
  }



  onAddDetail(): void {
    if (this.myFormAdd.invalid) { return; }
    const { dateDetail, indicateur, valeur, donneesCalcule } = this.myFormAdd.value;
    const anneeSelectionnee = this.myFormAdd.get('annee')?.value;
    console.log("L'indicateur envoyes : ", this.myFormAdd.value)
    // const annee = Number(dateDetail.split('-')[0]);

    const mois = this.myFormAdd.get('mois')?.value;
    const annee = this.myFormAdd.get('annee')?.value;
    // const mois = Number(dateDetail.split('-')[1]);
    this.valeurIndicateurService.existsByAnneeAndIndicateur(annee,indicateur.id).subscribe(data=>{
      if(!data){
        this.notifyService.showError(
          "Impossible d'ajouter un détail pour une année qui n'existe pas encore dans les valeurs de l'indicateur.",
          "Année non enregistrée"
        );

      }else{
        // 👇 Extraire année et mois à partir de la chaîne "YYYY-MM"

        const indicateurId = this.myFormAdd.value.indicateur.id;
        this.detailIndicateurService
          .existsDetailForIndicateur(annee, mois, indicateurId)
          .pipe(
            take(1),
            switchMap(exists => {
              if (exists) {
                this.notifyService.showError(
                  'Un détail avec cette année et ce mois existe déjà pour cet indicateur.', 'Erreur'
                );
                return EMPTY;
              }

              // Construire l'objet à envoyer à l'API
              const payload = {
                annee,
                // periode,,
                mois,
                valeur,
                donneesCalcule,
                indicateur
              };

              // return this.detailIndicateurService.add(payload);
              //New version
              return this.detailIndicateurService.addDetail(payload);

            })
          )
          .subscribe(data => {
            this.notifyService.showSuccess('Détail ajouté avec succès !', 'Ajout');
            // Réinitialiser uniquement les champs nécessaires, garder indicateur ou service si nécessaire
            const indicateurSelectionne = this.myFormAdd.get('indicateur')?.value;
            this.myFormAdd.reset({
              indicateur: indicateurSelectionne,
              dateDetail: indicateurSelectionne?.periodicite === 'Mensuel'
                ? this.getCurrentMonthString(anneeSelectionnee)
                : '',
              mois: null,
              annee: anneeSelectionnee,
              valeur: '',
              donneesCalcule: '',
              service: this.myFormAdd.get('service')?.value || []
            });
            // Recalculer mois/annee
            this.normalizeDateDetail();
            // this.initmyForm();
            this.ajoutEffectue.emit();
            this.closebutton.nativeElement.click();

          });
      }
    }

    );


  }
  // getCurrentMonthString(): string {
  //   const now = new Date();
  //   const monthStr = now.getMonth() + 1 < 10 ? '0' + (now.getMonth() + 1) : now.getMonth() + 1;
  //   return `${now.getFullYear()}-${monthStr}`;
  // }
  getCurrentMonthString(year?: number): string {
    const now = new Date();
    const monthStr = now.getMonth() + 1 < 10 ? '0' + (now.getMonth() + 1) : now.getMonth() + 1;
    return `${year || now.getFullYear()}-${monthStr}`;
  }


  hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  hasRole(roleToCheck: string): boolean {
    return this.roleService.hasRole(roleToCheck);
  }

  onValueChangeService(newValue) {

    if(this.myFormAdd.value.service){
      this.indicateurService.getByServiceId(this.myFormAdd.value.service.id).subscribe(data=>{
        this.listeIndicateurs=data
      });
    }

  }


  onMaterialGroupChange($event: Iindicateur) {

      // const periodicite = $event?.periodicite;
      //   this.myFormAdd.patchValue({ periode: '' });
  }
   protected readonly ROLES_ALL = ROLES_ALL;
      protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
}
