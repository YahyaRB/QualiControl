import {Component, Input, OnInit, ViewChild, ElementRef, Output, EventEmitter} from '@angular/core';
import { Irole } from '../../../Services/Interfaces/irole';
import { UtilisateurService } from '../../../Services/utilisateur.service';
import { Iuser } from '../../../Services/Interfaces/iuser';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../Services/notification.service';
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE} from '../../../Roles';
import { RoleService } from '../../../Services/role.service';
import { Iservice } from '../../../Services/Interfaces/iservice';
import { forkJoin } from 'rxjs';
import {ListeServicesComponent} from "../liste-services/liste-services.component";
import {ServService} from "../../../Services/serv.service";

@Component({
  selector: 'app-add-service',
  templateUrl: './add-service.component.html',
  styleUrls: ['./add-service.component.css']
})
export class AddServiceComponent implements OnInit {
  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
  @Output() ajoutEffectue = new EventEmitter<void>();
  @Input() listeServices: Iservice[] = [];
  myFormAdd: FormGroup;
  service: Iservice;


  constructor(
    private notifyService: NotificationService,
    private serviceC: ListeServicesComponent,
    private servService:ServService,
    private formBuilder: FormBuilder,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.initmyForm();
  }

  private initmyForm() {
    this.myFormAdd = this.formBuilder.group({
      libelle: ['', Validators.required],
       });
  }

  onAdd() {
    const formValue = this.myFormAdd.value;

    forkJoin({
      libelleExists: this.servService.existeBylibelle(formValue.libelle),
    }).subscribe(({ libelleExists }) => {
      if (libelleExists) {
        this.notifyService.showError("Ce service existe déjà !!", "Erreur Service");
      }


      if (!libelleExists) {
        this.servService.addservice(formValue).subscribe(data => {
          this.service = data;



          this.notifyService.showSuccess("Service ajouté avec succès !!", "Ajout Service");
          this.initmyForm();
            this.ajoutEffectue.emit();
            this.closebutton.nativeElement.click();
        });
      }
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
