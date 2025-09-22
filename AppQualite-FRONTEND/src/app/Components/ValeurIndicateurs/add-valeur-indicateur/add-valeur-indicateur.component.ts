import {Component, ElementRef, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {Iservice} from "../../../Services/Interfaces/iservice";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {NotificationService} from "../../../Services/notification.service";
import {ListeIndicateursComponent} from "../../Indicateurs/liste-indicateurs/liste-indicateurs.component";
import {IndicateurService} from "../../../Services/indicateur.service";
import {RoleService} from "../../../Services/role.service";
import {EMPTY, switchMap, take} from "rxjs";
import {Ivaleurindicateur} from "../../../Services/Interfaces/ivaleurindicateur";
import {ListeValeurIndicateursComponent} from "../liste-valeur-indicateurs/liste-valeur-indicateurs.component";
import {ValeurindicateurService} from "../../../Services/valeurindicateur.service";
import {DatePipe} from "@angular/common";

@Component({
  selector: 'app-add-valeur-indicateur',
  templateUrl: './add-valeur-indicateur.component.html',
  styleUrls: ['./add-valeur-indicateur.component.css'],
  providers:[DatePipe]
})
export class AddValeurIndicateurComponent  implements OnInit {
  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
  @Output() ajoutEffectue = new EventEmitter<void>();
  @Input() listeServices: Iservice[] = [];
  @Input() listeValeursIndicateurs: Ivaleurindicateur[] = [];
  listeIndicateurs: Iindicateur[] = [];
  myFormAdd: FormGroup;
  valeurIndicateur: Ivaleurindicateur;

  years: number[] = [];


  constructor(
    private notifyService: NotificationService,
    private valeurIndicateurC: ListeValeurIndicateursComponent,
    private valeurIndicateurService:ValeurindicateurService,
    private indicateurService:IndicateurService,
    private formBuilder: FormBuilder,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.initmyForm();
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= 1950; year--) {
      this.years.push(year);
    }
  }

  private initmyForm() {
    this.myFormAdd = this.formBuilder.group({
      annee: ['', Validators.required],
 
      moyenne: ['', Validators.required],
      service: [[], Validators.required],
      indicateur: [[], Validators.required],
    });
  }

  onAddValeur(): void {
    if (this.myFormAdd.invalid) { return; }

    const { annee, moyenne, indicateur } = this.myFormAdd.value;
    const indicateurId = indicateur.id;

    this.valeurIndicateurService.existsByAnneeAndIndicateur(annee, indicateurId)
      .pipe(
        take(1),
        switchMap(exists => {
          if (exists) {
            this.notifyService.showError(
              'Une valeur pour cette année existe déjà pour cet indicateur !',
              'Erreur'
            );
            return EMPTY;
          }

          const payload = {
            annee,
            moyenne,
            indicateur
          };

          return this.valeurIndicateurService.add(payload);
        })
      )
      .subscribe(() => {
        this.notifyService.showSuccess(
          'Valeur ajoutée avec succès !', 'Ajout'
        );
        this.initmyForm();
        setTimeout(() => {
          this.ajoutEffectue.emit();
          this.closebutton.nativeElement.click();
        }, 400);
      });
  }


  hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  hasRole(roleToCheck: string): boolean {
    return this.roleService.hasRole(roleToCheck);
  }

  onMaterialGroupChange($event: Event) {

  }

  onValueChangeService(newValue) {

    if(this.myFormAdd.value.service){
      this.myFormAdd.patchValue({ moyenne: '' });
      this.indicateurService.getByServiceId(this.myFormAdd.value.service.id).subscribe(data=>{
        this.listeIndicateurs=data
      });
    }

  }
  onSelectionChange(): void {
    const indicateur = this.myFormAdd.get('indicateur')?.value;
    const annee = this.myFormAdd.get('annee')?.value;
    if (indicateur && annee) {
      this.valeurIndicateurService.getMoyenneParIndicateurEtAnnee(indicateur.id, annee)
        .subscribe(moyenne => {
          this.myFormAdd.patchValue({ moyenne: moyenne });
        }, error => {
          this.myFormAdd.patchValue({ moyenne: '' });
          console.error('Erreur lors de la récupération de la moyenne', error);
        });
    } else {
      this.myFormAdd.patchValue({ moyenne: '' });
    }
  }

}
