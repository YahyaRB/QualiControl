import {Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {ROLES_ADMIN_QUALITE} from "../../../Roles";
import {ServService} from "../../../Services/serv.service";
import {ListeServicesComponent} from "../liste-services/liste-services.component";

@Component({
  selector: 'app-update-service',
  templateUrl: './update-service.component.html',
  styleUrls: ['./update-service.component.css']
})
export class UpdateServiceComponent implements OnInit,OnChanges{
@ViewChild('closebutton') closebutton;
@Output() updateEffectue = new EventEmitter<void>();
@Input()
public service:Iservice;
@Input()
listeServices: Iservice[] = [];
myFormUpdate:FormGroup;
serviceExist:boolean=false;

  constructor(private servService: ServService,
    private formBuilder: FormBuilder,
    private serviceC:ListeServicesComponent,
    private notifyService : NotificationService,
    private roleService: RoleService) {}

  onUpdate() {
    const libelle = this.myFormUpdate.value.libelle;

    this.servService.existeBylibelle(libelle).subscribe(exists => {
      if (exists && libelle !== this.service.libelle) {
        this.serviceExist = true;
        this.notifyService.showError("Ce service existe déjà !!", "Erreur");
      } else {
        this.serviceExist = false;

        // Appel de update uniquement si le service n'existe pas déjà
        this.servService.updateservice(this.myFormUpdate.value, this.service.id).subscribe(() => {
          this.notifyService.showSuccess("Service modifié avec succès !!", "Modification Service");
          this.initmyUpdateForm();
            this.updateEffectue.emit();
            this.closebutton.nativeElement.click();
        });
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if(this.service){
    this.affectUsertoForm(this.service.id);
  }

}
  ngOnInit(): void {
    this.initmyUpdateForm();
  }
private initmyUpdateForm() {
    this.myFormUpdate = this.formBuilder.group({
      libelle: ['', Validators.required],
    });


  }

private affectUsertoForm(id:number){
    this.myFormUpdate.setValue({
      libelle: this.service.libelle,
    });

  }

  onMaterialGroupChange($event: Event) {

  }
  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
}

