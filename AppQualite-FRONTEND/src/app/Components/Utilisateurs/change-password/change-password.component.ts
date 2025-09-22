import {Component, Input, OnChanges, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Iuser} from "../../../Services/Interfaces/iuser";
import {UtilisateurService} from "../../../Services/utilisateur.service";
import {NotificationService} from "../../../Services/notification.service";
import {TokenStorageService} from "../../../Auth/services/token-storage.service";
import {RoleService} from "../../../Services/role.service";
import {ROLES_ADMIN} from "../../../Roles";

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.css']
})
export class ChangePasswordComponent implements OnInit{
  @ViewChild('closebutton') closebutton;
  @Input()
  public user:Iuser;
  myFormAdd:FormGroup;
  showPassword: any;
  showconfirmPassword: any;

constructor(private userService:UtilisateurService,
            private formBuilder: FormBuilder,
            private notifyService: NotificationService,
            private roleService: RoleService) {
}

  onSubmit() {
    this.userService.changePassword(this.user.id,this.myFormAdd.value.password).subscribe(data=>{
        this.notifyService.showSuccess("Mot de passe modifié avec succés !!", "Changement Mot de Passe")
    }
    );
    setTimeout(() => {
      this.closebutton.nativeElement.click();
    },  400);
  }

private initMyForm(){
  this.myFormAdd = this.formBuilder.group({
    confirmpassword:['',Validators.required],
    password: ['',Validators.required],

  }, {validator: this.passwordMatchValidator});
}
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }
  toggleConfirmPasswordVisibility(): void {
    this.showconfirmPassword = !this.showconfirmPassword;
  }

  passwordMatchValidator(formGroup: FormGroup) {



    const passwordControl = formGroup.get('password');
    const confirmPasswordControl = formGroup.get('confirmpassword');

    if (passwordControl.value !== confirmPasswordControl.value) {
      confirmPasswordControl.setErrors({passwordMismatch: true});
    } else {
      confirmPasswordControl.setErrors(null);
    }
  }


  ngOnInit(): void {
    this.initMyForm();
  }

  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }


  protected readonly ROLES_ADMIN = ROLES_ADMIN;
}
