import {Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {IndicateurService} from "../../../Services/indicateur.service";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {EMPTY, switchMap, take} from "rxjs";
import {Idetailindicateur} from "../../../Services/Interfaces/idetailindicateur";
import {DetailindicateurService} from "../../../Services/detailindicateur.service";
import {ListeDetailIndicateursComponent} from "../liste-detail-indicateurs/liste-detail-indicateurs.component";
import {DatePipe} from "@angular/common";



@Component({
  selector: 'app-update-detail-indicateur',
  templateUrl: './update-detail-indicateur.component.html',
  styleUrls: ['./update-detail-indicateur.component.css'],
  providers:[DatePipe]
})
export class UpdateDetailIndicateurComponent   implements OnInit,OnChanges {
// Dans ton component
  moisDisponibles: {label: string, value: number, bloque: boolean}[] = [];
  //------------------------------
  @ViewChild('closebutton') closebutton;
  @Output() updateEffectue = new EventEmitter<void>();
  @Input()
  public detailIndicateur: Idetailindicateur;
  @Input()
  listeServices: Iservice[] = [];
  listeIndicateurs: Iindicateur[] = [];
  listeDetailIndicateurByAnneAndIndicateur: Idetailindicateur[];
  myFormUpdate: FormGroup;
  dateToday: Date;
currentYear = new Date().getFullYear();
  currentPeriodicite: string;

availableYears: number[] = [];
  constructor(private detailIndicateurService: DetailindicateurService,
              private formBuilder: FormBuilder,
              private detailIndicateurC: ListeDetailIndicateursComponent,
              private notifyService: NotificationService,
              private roleService: RoleService,
              private indicateurService: IndicateurService) {
  }

  onUpdateDetail(): void {

    if (this.myFormUpdate.invalid) { return; }
    let { annee, mois, valeur, indicateur, donneesCalcule } = this.myFormUpdate.value;
    const detIdCourant = this.detailIndicateur.id;
    if (typeof mois === 'string' && mois.includes('-')) {
      mois = parseInt(mois.split('-')[1], 10); // "2025-04" → 4
    }
    // // 1. Récupérer l'objet indicateur complet
    this.indicateurService.getById(indicateur).pipe(
      take(1),
      switchMap(indicateurSelect =>
        this.detailIndicateurService.existsDetailForIndicateurForUpdate(
          annee,
          mois,
          indicateurSelect.id,
          detIdCourant
        ).pipe(
          take(1),
          switchMap(exists => {
            if (exists) {
              this.notifyService.showError(
                'Un détail avec cette année et cette période existe déjà pour cet indicateur.',
                'Erreur'
              );
              return EMPTY;
            }

            // Préparation du payload conforme à Idetailindicateur
            const payload: Idetailindicateur = {
              annee,
              mois,
              valeur,
              donneesCalcule,
              indicateur: indicateurSelect
            };

            return this.detailIndicateurService.update(payload, detIdCourant);
          })
        )
      )
    ).subscribe(() => {
      this.notifyService.showSuccess(
        'Détail modifié avec succès !',
        'Modification Détail'
      );
      this.initmyUpdateForm();
      setTimeout(() => {
        this.updateEffectue.emit();
        this.closebutton.nativeElement.click();
      }, 400);
    });
    console.log("Valeurs envoyées :", this.myFormUpdate.value);

  }


  ngOnChanges(changes: SimpleChanges): void {
    // if (this.detailIndicateur) {
    //   this.listeIndicateursFromServiceSelected()
    //   this.affectUsertoForm(this.detailIndicateur.id);
    // }
    if (this.detailIndicateur) {
      this.listeIndicateursFromServiceSelected();
      this.affectUsertoForm();
    }
  }


  ngOnInit(): void {
    this.dateToday = new Date;
    this.initmyUpdateForm();
    const startYear = 2010;
    const endYear = this.currentYear;
  this.availableYears = Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);
    // Vérification cohérence mois / année pour les indicateurs mensuels
    this.myFormUpdate.get('mois')?.valueChanges.subscribe(moisValue => {
      if (this.currentPeriodicite === 'Mensuel' && moisValue) {
        const selectedMonthYear = moisValue.split('-')[0]; // yyyy
        const selectedYear = this.myFormUpdate.get('annee')?.value;
        if (selectedMonthYear !== selectedYear?.toString()) {
          this.notifyService.showError(
            "Le mois choisi doit appartenir à la même année que celle sélectionnée. Choisissez d'abord l'année appropriée",
            "Erreur"
          );
          // Réinitialiser la valeur du mois pour forcer le choix correct
          this.myFormUpdate.get('mois')?.setValue(null, { emitEvent: false });
        }
      }
    });
  }



  private initmyUpdateForm() {

    this.myFormUpdate = this.formBuilder.group({
      service: [null, Validators.required],
      indicateur: [null, Validators.required],
      annee: ['', Validators.required],
      mois: ['', Validators.required],
      valeur: ['', Validators.required],
      donneesCalcule: ['', Validators.required],
    });
  }

  private affectUsertoForm() {

    const d = this.detailIndicateur;
    this.currentPeriodicite = d.indicateur.periodicite
    // Ici on construit la valeur pour <input type="month">
    const moisFormate = `${d.annee}-${d.mois.toString().padStart(2, '0')}`;
    this.myFormUpdate.patchValue({
      service: d.indicateur.service.id,
      indicateur: d.indicateur.id,
      annee: d.annee,
      // mois: d.mois,
      mois: moisFormate, // ✅ format yyyy-MM
      valeur: d.valeur,
      donneesCalcule: d.donneesCalcule,
    });


    // Maintenant que le formulaire est rempli
    const annee = this.myFormUpdate.value.annee;
    const idIndicateur = this.myFormUpdate.value.indicateur; // PAS .id

    this.detailIndicateurService.getParMois(annee, idIndicateur)
      .subscribe(result => {
        this.listeDetailIndicateurByAnneAndIndicateur = result;
        console.log("Liste des détails :", this.listeDetailIndicateurByAnneAndIndicateur);
      });
  }
  getPeriodeLabel(periodicite: string, mois: number, annee: number): string {
    switch (periodicite) {
      case 'Annuelle':
        return `${annee}`;
      case 'Mensuel':
        return `${annee}-${mois.toString().padStart(2, '0')}`;
      case 'Trimestriel':
        const trimestres = ['Jan - Mar', 'Apr - Jun', 'Jul - Sep', 'Oct - Dec'];
        return `${trimestres[mois - 1]} ${annee}`;
      case 'Semestriel':
        const semestres = ['Jan - Jun', 'Jul - Dec'];
        return `${semestres[mois - 1]} ${annee}`;
      default:
        return '';
    }
  }


  onMaterialGroupChange($event: Event) {

  }

  hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  onValueChangeService(newValue) {

    if (this.myFormUpdate.value.service) {
      this.indicateurService.getByServiceId(this.myFormUpdate.value.service).subscribe(data => {
        this.listeIndicateurs = data
      });
    }

  }
  listeIndicateursFromServiceSelected() {
      this.indicateurService.getByServiceId(this.detailIndicateur.indicateur.service.id).subscribe(data => {
        this.listeIndicateurs = data
      });
    }

  onSelectionChange() {
    const idIndicateur = this.myFormUpdate.value.indicateur;
    if (idIndicateur) {
      this.indicateurService.getById(idIndicateur).subscribe(ind => {
        this.currentPeriodicite = ind.periodicite;
      });
    }
  }

}
