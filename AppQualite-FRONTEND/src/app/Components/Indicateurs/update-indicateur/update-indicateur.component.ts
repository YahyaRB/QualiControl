import {Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {ROLES_ADMIN_QUALITE} from "../../../Roles";
import {ServService} from "../../../Services/serv.service";
import {ListeIndicateursComponent} from "../liste-indicateurs/liste-indicateurs.component";
import {IndicateurService} from "../../../Services/indicateur.service";
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {EMPTY, switchMap, take} from "rxjs";



@Component({
  selector: 'app-update-indicateur',
  templateUrl: './update-indicateur.component.html',
  styleUrls: ['./update-indicateur.component.css']
})
export class UpdateIndicateurComponent  implements OnInit,OnChanges{
  @ViewChild('closebutton') closebutton;
  @Output() updateEffectue = new EventEmitter<void>();
  @Input()
  public indicateur:Iindicateur;
  @Input()
  listeServices: Iservice[] = [];
  @Input()
  listeSIndicateurs: Iindicateur[] = [];
  myFormUpdate:FormGroup;
  indicateurExist:boolean=false;

  constructor(private indicateurService: IndicateurService,
              private formBuilder: FormBuilder,
              private notifyService : NotificationService,
              private roleService: RoleService) {}

  onUpdate(): void {
    if (this.myFormUpdate.invalid) { return; }

    const { libelle, service } = this.myFormUpdate.value;      // service est l’objet sélectionné
    const serviceId = service?.id ?? this.indicateur.service.id;
    const currentId = this.indicateur.id;

    this.indicateurService.existsLibelleForService(libelle, serviceId, currentId)
      .pipe(
        take(1),
        switchMap(exists => {
          if (exists) {
            this.notifyService.showError(
              'Un indicateur portant déjà ce libellé existe pour ce service !', 'Erreur'
            );
            return EMPTY;      // stoppe la chaîne RxJS
          }
          this.myFormUpdate.value.service=this.listeServices.find(n=>
            n.id===this.myFormUpdate.value.service);
          return this.indicateurService.update(this.myFormUpdate.value, currentId);
        })
      )
      .subscribe(() => {
        this.notifyService.showSuccess('Indicateur modifié avec succès !', 'Modification Indicateur');
        this.initmyUpdateForm();
        setTimeout(() => {
          this.updateEffectue.emit();
          this.closebutton.nativeElement.click();
        }, 400);
      });
  }


  ngOnChanges(changes: SimpleChanges): void {

    if(this.indicateur){
      console.log(this.indicateur.id)
      console.log(this.indicateur.objectif)
      this.affectUsertoForm(this.indicateur.id);
    }

  }
  ngOnInit(): void {
    this.initmyUpdateForm();
  }
  private initmyUpdateForm() {
    this.myFormUpdate = this.formBuilder.group({
      libelle: ['', Validators.required],
      objectif: ['', Validators.required],
      axe:[[], Validators.required],
      type_calcul: [[], Validators.required],
      periodicite: [[], Validators.required],
      formule_calcul: ['', Validators.required],
      valeurCible: ['', Validators.required],
      responsable_calcul: ['', Validators.required],
      service: [[], Validators.required],

    });


  }
  private affectUsertoForm(id:number){
    this.myFormUpdate.setValue({
      libelle: this.indicateur.libelle,
      objectif: this.indicateur.objectif,
      axe:this.indicateur.axe,
      type_calcul: this.indicateur.type_calcul,
      periodicite: this.indicateur.periodicite,
      formule_calcul: this.indicateur.formule_calcul,
      valeurCible: this.indicateur.valeurCible,
      responsable_calcul: this.indicateur.responsable_calcul,
      service: this.indicateur.service.id
    });
  }

  onMaterialGroupChange($event: Event) {

  }
  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
}

