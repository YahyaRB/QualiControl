import {Component, Input, OnInit, ViewChild, ElementRef, Output, EventEmitter} from '@angular/core';
import { Irole } from '../../../Services/Interfaces/irole';
import { UtilisateurService } from '../../../Services/utilisateur.service';
import { Iuser } from '../../../Services/Interfaces/iuser';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../Services/notification.service';
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE} from '../../../Roles';
import { RoleService } from '../../../Services/role.service';
import { Iservice } from '../../../Services/Interfaces/iservice';
import {EMPTY, forkJoin, switchMap, take} from 'rxjs';
import {ServService} from "../../../Services/serv.service";
import {ListeIndicateursComponent} from "../liste-indicateurs/liste-indicateurs.component";
import {IndicateurService} from "../../../Services/indicateur.service";
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";

@Component({
  selector: 'app-add-indicateur',
  templateUrl: './add-indicateur.component.html',
  styleUrls: ['./add-indicateur.component.css']
})
export class AddIndicateurComponent implements OnInit {
  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
  @Output() ajoutEffectue = new EventEmitter<void>();
  @Input() listeServices: Iservice[] = [];
  @Input() listeIndicateurs: Iservice[] = [];
  myFormAdd: FormGroup;
  indicateur: Iindicateur;


  constructor(
    private notifyService: NotificationService,
    private indicateurService:IndicateurService,
    private formBuilder: FormBuilder,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.initmyForm();
  }

  private initmyForm() {
    this.myFormAdd = this.formBuilder.group({
      libelle: ['', Validators.required],
      objectif: ['', Validators.required],
      axe:[[], Validators.required],
      type_calcul: [[], Validators.required],
      valeurCible: [[], Validators.required],
      periodicite: [[], Validators.required],
      formule_calcul: ['', Validators.required],
      responsable_calcul: ['', Validators.required],
      service: [[], Validators.required],
    });
  }

  onAdd(): void {
    if (this.myFormAdd.invalid) { return; }
    const { libelle, service } = this.myFormAdd.value;

    const serviceId = service.id;
    this.indicateurService
      .existsLibelleForServiceOnCreate(libelle, serviceId)
      .pipe(
        take(1),
        switchMap(exists => {
          if (exists) {
            this.notifyService.showError(
              'Cet indicateur existe déjà pour ce service !', 'Erreur'
            );
            return EMPTY;          // stoppe la chaîne RxJS
          }
          return this.indicateurService.add(this.myFormAdd.value);
        })
      )
      .subscribe(data => {
        this.indicateur = data;
        this.notifyService.showSuccess(
          'Indicateur ajouté avec succès !', 'Ajout'
        );
        this.initmyForm();
          this.ajoutEffectue.emit();
          this.closebutton.nativeElement.click();
      });
  }

  hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  hasRole(roleToCheck: string): boolean {
    return this.roleService.hasRole(roleToCheck);
  }

  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;

  onMaterialGroupChange($event: Event) {

  }

}
