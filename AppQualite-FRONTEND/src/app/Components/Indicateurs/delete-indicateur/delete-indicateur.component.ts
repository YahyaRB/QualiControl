import {Component, EventEmitter, Input, Output, ViewChild} from '@angular/core';
import {Iservice} from "../../../Services/Interfaces/iservice";
import {ServService} from "../../../Services/serv.service";
import {ListeServicesComponent} from "../../Services/liste-services/liste-services.component";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {ROLES_ADMIN_QUALITE} from "../../../Roles";
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {ListeIndicateursComponent} from "../liste-indicateurs/liste-indicateurs.component";
import {IndicateurService} from "../../../Services/indicateur.service";
import {take} from "rxjs";
import {DetailindicateurService} from "../../../Services/detailindicateur.service";

@Component({
  selector: 'app-delete-indicateur',
  templateUrl: './delete-indicateur.component.html',
  styleUrls: ['./delete-indicateur.component.css']
})
export class DeleteIndicateurComponent {
@Output() deleteEffectue = new EventEmitter<void>();
@ViewChild('closebutton') closebutton;
@Input()
public indicateur:Iindicateur;

constructor(private indicateurService: IndicateurService,
  private indicateurC:ListeIndicateursComponent,
  private detailIndicateurService:DetailindicateurService,
  private notifyService : NotificationService,
  private roleService: RoleService) {}

  onDelete(): void {
    // 1. On vérifie s’il existe des détails
    this.detailIndicateurService.hasDetails(this.indicateur.id).pipe(take(1)).subscribe(has => {
      if (has) {

        this.notifyService.showError(
          'Impossible de supprimer : cet indicateur possède déjà des détails.',
          'Conflit de suppression'
        );
      } else {
        // 2. On supprime
        this.indicateurService.delete(this.indicateur.id).pipe(take(1)).subscribe({
          next: () => {
            this.notifyService.showSuccess('Indicateur supprimé', 'Suppression');

            setTimeout(() => {
              this.deleteEffectue.emit();
              this.closebutton.nativeElement.click();
            },);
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
/*onDelete() {

  this.indicateurService.delete(this.indicateur.id).subscribe(data=>
    this.notifyService.showSuccess("Indicateur supprimé avec succés !!", "Suppression Indicateur")
  );

  setTimeout(() => {
    this.indicateurC.ngOnInit();
    this.closebutton.nativeElement.click();
  },  400);
}*/
hasRoleGroup(rolesToCheck:string[]):boolean {
  return this.roleService.hasRoleGroup(rolesToCheck);
}

protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
}
