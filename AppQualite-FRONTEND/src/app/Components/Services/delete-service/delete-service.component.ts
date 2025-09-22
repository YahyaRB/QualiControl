import {Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import {UtilisateurService} from "../../../Services/utilisateur.service";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE} from "../../../Roles";
import {ListeServicesComponent} from "../liste-services/liste-services.component";
import {ServService} from "../../../Services/serv.service";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {IndicateurService} from "../../../Services/indicateur.service";
import {take} from "rxjs";

@Component({
  selector: 'app-delete-service',
  templateUrl: './delete-service.component.html',
  styleUrls: ['./delete-service.component.css']
})
export class DeleteServiceComponent {
  @Output() deleteEffectue = new EventEmitter<void>();
  @ViewChild('closebutton') closebutton;
  @Input()
  public service:Iservice;

  constructor(private servService: ServService,
              private serviceC:ListeServicesComponent,
              private notifyService : NotificationService,
              private indicateurService:IndicateurService,
              private roleService: RoleService) {}

  onDelete(): void {
    // 1) On vérifie d'abord s’il existe des indicateurs
    this.indicateurService.hasIndicateurs(this.service.id).pipe(take(1)).subscribe(has => {
      if (has) {
        this.notifyService.showError(
          'Impossible de supprimer : ce service a des indicateurs liés.',
          'Conflit de suppression'
        );
      } else {

        this.servService.deleteservice(this.service.id).pipe(take(1)).subscribe({
          next: () => {
            this.notifyService.showSuccess('Service supprimé.', 'Suppression réussie');
              this.deleteEffectue.emit();
              this.closebutton.nativeElement.click();
          },
          error: err => {
            if (err.status === 409) {
              this.notifyService.showError(
                'Suppression refusée en base (conflit de FK).',
                'Erreur'
              );
            } else {
              this.notifyService.showError(
                'Une erreur est survenue lors de la suppression.',
                'Erreur'
              );
            }
          }
        });
      }
    });
  }

  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
}
