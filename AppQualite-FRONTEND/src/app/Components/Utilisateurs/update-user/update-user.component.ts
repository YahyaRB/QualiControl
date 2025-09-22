import {Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import {EMPTY, forkJoin, map, of, throwError} from 'rxjs';
import { catchError, switchMap, take } from 'rxjs/operators';
import { Iservice } from "../../../Services/Interfaces/iservice";
import { Irole } from "../../../Services/Interfaces/irole";
import { Iuser } from "../../../Services/Interfaces/iuser";
import { ListeUtilisateursComponent } from "../liste-utilisateurs/liste-utilisateurs.component";
import { NotificationService } from "../../../Services/notification.service";
import { UtilisateurService } from "../../../Services/utilisateur.service";
import { RoleService } from "../../../Services/role.service";
import { ROLES_ADMIN } from "../../../Roles";

@Component({
  selector: 'app-update-user',
  templateUrl: './update-user.component.html',
  styleUrls: ['./update-user.component.css']
})
export class UpdateUserComponent implements OnInit, OnChanges {
  @ViewChild('closebutton') closebutton;
  @Output() updateEffectue = new EventEmitter<void>();
  @Input() public user!: Iuser;
  @Input() listeServices: Iservice[] = [];
  @Input() listeRoles: Irole[] = [];

  myFormUpdate!: FormGroup;


  constructor(
    private formBuilder: FormBuilder,
    private userService: UtilisateurService,
    private roleService: RoleService,
    private notifyService: NotificationService,
    private userC: ListeUtilisateursComponent
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.user && this.myFormUpdate) {
      this.patchForm(this.user);
    }
  }

  private initForm() {
    this.myFormUpdate = this.formBuilder.group({
      id:           [null],
      nom:          ['', Validators.required],
      prenom:       ['', Validators.required],
      username:     ['', Validators.required],
      email:        ['', [Validators.required, Validators.email]],
      session:      ['', Validators.required],
     // matricule:    [''],
      service:      [null, Validators.required],
      listeRoles:   [[], Validators.required],
      //password: ['',],
      //confirmpassword: ['',],
    });
  }


  private patchForm(user: Iuser) {
    const roleIds    = user.roles.map(r => r.id);
    const serviceId  = user.service?.id ?? null;

    this.myFormUpdate.patchValue({
      id:         user.id,
      nom:        user.nom,
      prenom:     user.prenom,
      username:   user.username,
      email:      user.email,
      session:    user.session,
      service:    serviceId,
      listeRoles: roleIds
    });
  }

  onUpdateUser(): void {
    if (this.myFormUpdate.invalid) return;

    const form = this.myFormUpdate.value;
    const id = form.id as number;


    this.userService.existsNomPrenomForUpdate(form.nom, form.prenom, id).pipe(
      take(1),
      switchMap(ex1 => ex1
        ? throwError(() => new Error('dup-nom-prenom'))
        : of(null)
      ),
      switchMap(() => this.userService.existsUsernameForUpdate(form.username, id)),
      switchMap(ex2 => ex2
        ? throwError(() => new Error('dup-username'))
        : of(null)
      ),
      switchMap(() => this.userService.existsEmailForUpdate(form.email, id)),
      switchMap(ex3 => ex3
        ? throwError(() => new Error('dup-email'))
        : of(null)
      ),


      // 1) Mise à jour de l’utilisateur
      switchMap(() => this.userService.updateUser(form, id)),

      // 2) Réaffectation des rôles
      switchMap(updatedUser =>
        this.userService.deleteAllRoles(updatedUser.id).pipe(
          switchMap(() => {
            const calls = form.listeRoles.map((roleId: number) =>
              this.userService.addRolesUserUpdated(updatedUser.id, roleId)
            );
            return calls.length ? forkJoin(calls) : of([]);
          }),
          map(() => updatedUser) // renvoyer updatedUser pour la suite
        )
      ),

      // 3) Si mot de passe fourni, appeler changePassword


      catchError(err => {
        switch (err.message) {
          case 'dup-nom-prenom':
            this.notifyService.showError('Nom+prénom déjà utilisé','Erreur'); break;
          case 'dup-username':
            this.notifyService.showError('Username déjà utilisé','Erreur'); break;
          case 'dup-email':
            this.notifyService.showError('Email déjà utilisé','Erreur'); break;
          case 'dup-matricule':
            this.notifyService.showError('Matricule déjà utilisé','Erreur'); break;
          default:
            this.notifyService.showError('Erreur modification','Erreur');
        }
        return EMPTY;
      })
    ).subscribe(() => {
      this.notifyService.showSuccess('Utilisateur modifié','Succès');
      this.myFormUpdate.reset();
      setTimeout(() => {
        this.updateEffectue.emit();
        this.closebutton.nativeElement.click();
      }, 400);
    });
  }


  hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  protected readonly ROLES_ADMIN = ROLES_ADMIN;

  onMaterialGroupChange($event: Event) {

  }
}
