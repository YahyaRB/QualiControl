import {Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {IndicateurService} from "../../../Services/indicateur.service";
import {ListeIndicateursComponent} from "../../Indicateurs/liste-indicateurs/liste-indicateurs.component";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {EMPTY, switchMap, take} from "rxjs";
import {ValeurindicateurService} from "../../../Services/valeurindicateur.service";
import {Ivaleurindicateur} from "../../../Services/Interfaces/ivaleurindicateur";

@Component({
  selector: 'app-update-valeur-indicateur',
  templateUrl: './update-valeur-indicateur.component.html',
  styleUrls: ['./update-valeur-indicateur.component.css']
})
export class UpdateValeurIndicateurComponent   implements OnInit,OnChanges{
  @ViewChild('closebutton') closebutton;
  @Output() updateEffectue = new EventEmitter<void>();
  @Input()
  public valeurIndicateur:Ivaleurindicateur;
  @Input()
  listeServices: Iservice[] = [];
  @Input() listeValeursIndicateurs: Ivaleurindicateur[] = [];
  myFormUpdate:FormGroup;
  listeIndicateurs: Iindicateur[] = [];
  indicateurExist:boolean=false;
  years: number[] = [];
  constructor(valeurindicateurService : ValeurindicateurService,
              private formBuilder: FormBuilder,
              private notifyService : NotificationService,
              private indicateurService: IndicateurService,
              private valeurIndicateurService: ValeurindicateurService,
              private roleService: RoleService) {}

    onUpdate(): void {
        if (this.myFormUpdate.invalid) return;

        const formValue = this.myFormUpdate.value;

        this.indicateurService.getById(formValue.indicateur).subscribe(indic => {
            const payload: Ivaleurindicateur = {
                id: this.valeurIndicateur.id,
                annee: formValue.annee,
 
                moyenne: formValue.moyenne,
                indicateur: indic
            };

            this.valeurIndicateurService.update(payload, payload.id).subscribe(() => {
                this.notifyService.showSuccess('Valeur modifiée avec succès !', 'Modification');
                this.updateEffectue.emit();
                setTimeout(() => this.closebutton.nativeElement.click(), 300);
            }, error => {
                this.notifyService.showError("Erreur lors de la modification", "Erreur");
            });
        });
    }



  ngOnChanges(changes: SimpleChanges): void {
 if(this.valeurIndicateur){
        const service = this.valeurIndicateur.indicateur.service;
        if (service) {
            this.myFormUpdate.patchValue({ indicateur: null, moyenne: '' });
            this.loadIndicateursByService(service.id);
        }
    }
      this.affectUsertoForm(this.valeurIndicateur.id);
  }
  ngOnInit(): void {
    this.initmyUpdateForm();
  }
  private initmyUpdateForm() {
    this.myFormUpdate = this.formBuilder.group({
      annee: [[], Validators.required],

      moyenne: ['', Validators.required],
      service: [[], Validators.required],
      indicateur: [[], Validators.required],

    });


  }
  private affectUsertoForm(id:number){
    this.myFormUpdate.setValue({
      annee: this.valeurIndicateur.annee,

      moyenne: this.valeurIndicateur.moyenne,
      service: this.valeurIndicateur.indicateur.service.id,
      indicateur: this.valeurIndicateur.indicateur.id

    });

  }

  onMaterialGroupChange($event: Event) {

  }
  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }
  onValueChangeService(): void {
    const service = this.myFormUpdate.get('service')?.value;
    if (service) {
      this.myFormUpdate.patchValue({ indicateur: null, moyenne: '' });
      this.loadIndicateursByService(service);
    }
  }
  loadIndicateursByService(serviceId: number): void {
    this.indicateurService.getByServiceId(serviceId).subscribe(data => {
      this.listeIndicateurs = data;
    });
  }
  onSelectionChange(): void {
    const indicateur = this.myFormUpdate.get('indicateur')?.value;
    const annee = this.myFormUpdate.get('annee')?.value;

    if (indicateur && annee) {
      this.valeurIndicateurService.getMoyenneParIndicateurEtAnnee(indicateur, annee)
        .subscribe(moyenne => {
          this.myFormUpdate.patchValue({ moyenne: moyenne });
        }, () => {
          this.myFormUpdate.patchValue({ moyenne: '' });
        });
    } else {
      this.myFormUpdate.patchValue({ moyenne: '' });
    }
  }
}

