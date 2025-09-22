import {Component, EventEmitter, Input, Output, ViewChild} from '@angular/core';
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {IndicateurService} from "../../../Services/indicateur.service";
import {ListeIndicateursComponent} from "../../Indicateurs/liste-indicateurs/liste-indicateurs.component";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {Idetailindicateur} from "../../../Services/Interfaces/idetailindicateur";
import {DetailindicateurService} from "../../../Services/detailindicateur.service";
import {ListeDetailIndicateursComponent} from "../liste-detail-indicateurs/liste-detail-indicateurs.component";
import {ROLES_ADMIN_QUALITE} from "../../../Roles";
@Component({
  selector: 'app-delete-detail-indicateur',
  templateUrl: './delete-detail-indicateur.component.html',
  styleUrls: ['./delete-detail-indicateur.component.css']
})
export class DeleteDetailIndicateurComponent {
  @ViewChild('closebutton') closebutton;
  @Output() deleteEffectue = new EventEmitter<void>();
  @Input()
  public detailIndicateur:Idetailindicateur;

  constructor(private detailIndicateurService: DetailindicateurService,
              private detailIndicateurC:ListeDetailIndicateursComponent,
              private notifyService : NotificationService,
              private roleService: RoleService) {}


  onDelete() {

    this.detailIndicateurService.delete(this.detailIndicateur.id).subscribe(data=>
      this.notifyService.showSuccess("Détail supprimé avec succés !!", "Suppression Détail")
    );

    setTimeout(() => {
      this.deleteEffectue.emit();
      this.closebutton.nativeElement.click();
    },  400);
  }
  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
}
