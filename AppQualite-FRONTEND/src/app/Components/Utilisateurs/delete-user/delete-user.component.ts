import {Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import {Iuser} from "../../../Services/Interfaces/iuser";
import {UtilisateurService} from "../../../Services/utilisateur.service";
import {ListeUtilisateursComponent} from "../liste-utilisateurs/liste-utilisateurs.component";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {ROLES_ADMIN} from "../../../Roles";

@Component({
  selector: 'app-delete-user',
  templateUrl: './delete-user.component.html',
  styleUrls: ['./delete-user.component.css']
})
export class DeleteUserComponent {
  @Output() deleteEffectue = new EventEmitter<void>();
  @ViewChild('closebutton') closebutton;
  @Input()
  public user:Iuser;

  constructor(private userService: UtilisateurService,
              private userC:ListeUtilisateursComponent,
              private notifyService : NotificationService,
              private roleService: RoleService) {}


  deleteUser() {

    this.userService.deleteUser(this.user.id).subscribe(data=>
      this.notifyService.showSuccess("Utilisateur supprimé avec succés !!", "Suppression Utilisateur")
    );

    setTimeout(() => {
      this.deleteEffectue.emit();
      this.closebutton.nativeElement.click();
    },  400);
  }
  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  protected readonly ROLES_ADMIN = ROLES_ADMIN;
}
