import {Component, Input, OnInit, ViewChild, ElementRef, Output, EventEmitter} from '@angular/core';
import { Irole } from '../../../Services/Interfaces/irole';
import { UtilisateurService } from '../../../Services/utilisateur.service';
import { Iuser } from '../../../Services/Interfaces/iuser';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../../Services/notification.service';
import { ListeUtilisateursComponent } from '../liste-utilisateurs/liste-utilisateurs.component';
import { ROLES_ADMIN } from '../../../Roles';
import { RoleService } from '../../../Services/role.service';
import { Iservice } from '../../../Services/Interfaces/iservice';
import {EMPTY, forkJoin, switchMap, take} from 'rxjs';
import { of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css']
})
export class AddUserComponent implements OnInit {
  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;
  @Output() ajoutEffectue = new EventEmitter<void>();
  myFormAdd: FormGroup;

  @Input() listeServices: Iservice[] = [];
  @Input() listeRoles: Irole[] = [];
  @Input() Users: Iuser[] = [];

  user: Iuser;
  showPassword = false;
  showconfirmPassword = false;

  constructor(
    private notifyService: NotificationService,
    private userC: ListeUtilisateursComponent,
    private formBuilder: FormBuilder,
    private userservice: UtilisateurService,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.initmyForm();
  }

  private initmyForm() {
    this.myFormAdd = this.formBuilder.group({
      username: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      listeRoles: [null, Validators.required],
      service: [[], Validators.required],
      //password: [''],
     // confirmpassword: [''],
     // matricule: [''],
      session: ['Actif', Validators.required],
      nom: ['', Validators.required],
      prenom: ['', Validators.required]
    });
  }

  passwordMatchValidator(formGroup: FormGroup) {
    const passwordControl = formGroup.get('password');
    const confirmPasswordControl = formGroup.get('confirmpassword');

    if (!passwordControl || !confirmPasswordControl) return;

    if (passwordControl.value !== confirmPasswordControl.value) {
      confirmPasswordControl.setErrors({ passwordMismatch: true });
    } else {
      confirmPasswordControl.setErrors(null);
    }
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showconfirmPassword = !this.showconfirmPassword;
  }


  onAddUser(): void {
    if (this.myFormAdd.invalid) return;
    const form = this.myFormAdd.value;

    this.userservice.existsNomPrenom(form.nom, form.prenom).pipe(
      take(1),
      switchMap(ex1 => ex1
        ? throwError(() => new Error('dup-nom-prenom'))
        : of(null)
      ),
      // 2️⃣ Vérifier le username
      switchMap(() => this.userservice.existeByUsername(form.username)),
      switchMap(ex2 => ex2
        ? throwError(() => new Error('dup-username'))
        : of(null)
      ),
      // 3️⃣ Vérifier l'email
      switchMap(() => this.userservice.existeByEmail(form.email)),
      switchMap(ex3 => ex3
        ? throwError(() => new Error('dup-email'))
        : of(null)
      ),
      // 4️⃣ **Nouveau**: vérifier le matricule
      switchMap(() => this.userservice.existsMatricule(form.matricule)),
      switchMap(ex4 => ex4
        ? throwError(() => new Error('dup-matricule'))
        : of(null)
      ),
      // 5️⃣ Création de l’utilisateur
      switchMap(() => this.userservice.register(form)),
      // 6️⃣ Affectation des rôles
      switchMap(createdUser => {
        const calls = form.listeRoles.map(roleId =>
          this.userservice.addRolesUserUpdated(createdUser.id, roleId)
        );
        return calls.length
          ? forkJoin(calls)
          : of([]);
      }),
      // Gestion centralisée des erreurs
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
            this.notifyService.showError('Erreur création','Erreur');
        }
        return EMPTY;
      })
    ).subscribe(() => {
      this.notifyService.showSuccess('Utilisateur créé','Succès');
      this.myFormAdd.reset();
      setTimeout(() => {
        this.ajoutEffectue.emit();
        this.closebutton.nativeElement.click();
      }, 400);
    });
  }


/*  onAdd() {
    const formValue = this.myFormAdd.value;

    forkJoin({
      usernameExists: this.userservice.existeByUsername(formValue.username),
      emailExists: this.userservice.existeByEmail(formValue.email)
    }).subscribe(({ usernameExists, emailExists }) => {
      if (usernameExists) {
        this.notifyService.showError("Ce username existe déjà !!", "Erreur Username");
      }
      if (emailExists) {
        this.notifyService.showError("Cet email existe déjà !!", "Erreur Email");
      }

      if (!usernameExists && !emailExists) {
        this.userservice.register(formValue).subscribe(data => {
          this.user = data;

          formValue.listeRoles.forEach(role =>
            this.userservice.addRoles(data.id, role).subscribe()
          );

          this.notifyService.showSuccess("Utilisateur ajouté avec succès !!", "Ajout Utilisateur");
          this.initmyForm();
          setTimeout(() => {
              this.userC.ngOnInit();
            this.closebutton.nativeElement.click();

          }, 400);
        });
      }
    });
  }*/

  hasRoleGroup(rolesToCheck: string[]): boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  hasRole(roleToCheck: string): boolean {
    return this.roleService.hasRole(roleToCheck);
  }

  protected readonly ROLES_ADMIN = ROLES_ADMIN;

  onMaterialGroupChange($event: Event) {

  }
}
