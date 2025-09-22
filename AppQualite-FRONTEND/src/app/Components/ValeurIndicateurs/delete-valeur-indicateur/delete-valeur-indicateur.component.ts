import {Component, EventEmitter, Input, Output, ViewChild} from '@angular/core';
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {IndicateurService} from "../../../Services/indicateur.service";
import {ListeIndicateursComponent} from "../../Indicateurs/liste-indicateurs/liste-indicateurs.component";
import {DetailindicateurService} from "../../../Services/detailindicateur.service";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {take} from "rxjs";
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE} from '../../../Roles';
import {Ivaleurindicateur} from "../../../Services/Interfaces/ivaleurindicateur";
import {ValeurindicateurService} from "../../../Services/valeurindicateur.service";

@Component({
  selector: 'app-delete-valeur-indicateur',
  templateUrl: './delete-valeur-indicateur.component.html',
  styleUrls: ['./delete-valeur-indicateur.component.css']
})
export class DeleteValeurIndicateurComponent {
  @Output() deleteEffectue = new EventEmitter<void>();
  @ViewChild('closebutton') closebutton;
  @Input()
  public valeurIndicateur:Ivaleurindicateur;

  constructor(private indicateurService: IndicateurService,
              private valeurIndicateurService:ValeurindicateurService,
              private notifyService : NotificationService,
              private roleService: RoleService) {}

  onDelete(): void {
    // 1. On vérifie s’il existe des détails

        this.valeurIndicateurService.delete(this.valeurIndicateur.id).pipe(take(1)).subscribe({
          next: () => {
            this.notifyService.showSuccess("Valeurs d'indicateur supprimé", 'Suppression');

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

