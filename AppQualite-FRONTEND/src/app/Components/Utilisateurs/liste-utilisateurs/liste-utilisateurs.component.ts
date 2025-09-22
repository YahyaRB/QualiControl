import {Component, OnChanges, OnInit, ViewChild} from '@angular/core';
import {TokenStorageService} from "../../../Auth/services/token-storage.service";
import {UtilisateurService} from "../../../Services/utilisateur.service";
import {FormBuilder, FormGroup, Validators} from "@angular/forms";
import {Irole} from "../../../Services/Interfaces/irole";
import {Iuser} from "../../../Services/Interfaces/iuser";
import {NotificationService} from "../../../Services/notification.service";
import {RoleService} from "../../../Services/role.service";
import {ROLES, ROLES_ADMIN, ROLES_ADMIN_QUALITE} from "../../../Roles";
import {ServService} from "../../../Services/serv.service";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {SortService} from "../../../Services/sort.service";


@Component({
  selector: 'app-liste-utilisateurs',
  templateUrl: './liste-utilisateurs.component.html',
  styleUrls: ['./liste-utilisateurs.component.css']
})
export class ListeUtilisateursComponent implements OnInit,OnChanges {
  @ViewChild(ListeUtilisateursComponent) ListeUtilisateurs: ListeUtilisateursComponent;
  POSTS;
  page: number = 1;
  count: number = 0;
  tableSize: number = 10;
  tableSizes: any = [5, 10, 15, 20];
  sort = { field: '', direction: 'asc' as 'asc' | 'desc' };
  users: Iuser[] = [];
  pfiltre: any;
  userSelected:Iuser=null;
  roles:Irole[]=[];
  services:Iservice[]=[];showSuccessAlert: boolean = false;
  successMessage: string = '';

  constructor(private tokenstorage: TokenStorageService,
              private userService: UtilisateurService,
              private notifyService: NotificationService,
              private servservice: ServService,
              private formBuilder: FormBuilder,
              private userservice: UtilisateurService,
              private roleService: RoleService,
              private sortService: SortService) {
    // Récupérer les utilisateurs et initialiser la dataSource après réception des données
    this.userService.getAllUsers().subscribe(data => {
      this.users = data;

    });
    this.servservice.getAll().subscribe(data=>
      this.services=data
    );
  }

  postList(): void {
    this.userService.getAllUsers().subscribe(data => {
      this.POSTS = data;
    })
  }
  getAllRoles() {
    this.roleService.getAllRoles().subscribe(data =>{
        this.roles = data
      if(this.tokenstorage.hasRole(ROLES.QUALITE)){
        this.roles = this.roles.filter(role => role.name !== 'Admin');
      }
    }

    );
  }
  getAllServices(){
    this.servservice.getAll().subscribe(data=>
      this.services=data
    );

  }
  ngOnChanges(): void {
    this.postList();
  }
  ngOnInit(): void {
    this.postList();
    this.getAllRoles();
    this.getAllServices()

  }
  recupUser(user: Iuser) {
    this.userSelected=user;

  }
  onTableDataChange(event: any) {
    this.page = event;
    this.postList();

  }
  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  protected readonly ROLES_ADMIN = ROLES_ADMIN;


  sortColumn(column: string) {
    if (this.sort.field === column) {
      // même colonne → on inverse la direction
      this.sort.direction = this.sort.direction === 'asc' ? 'desc' : 'asc';
    } else {
      // nouvelle colonne → tri ascendant par défaut
      this.sort.field = column;
      this.sort.direction = 'asc';
    }
    this.sortService.sortColumn(this.POSTS, column);
  }
  afficherSucces(message: string) {
    this.successMessage = message;
    this.showSuccessAlert = true;

    // Auto-disparition après 5 secondes (facultatif)
    setTimeout(() => {
      this.showSuccessAlert = false;
    }, 3000);
  }

    protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;

  isAdmin(post: Iuser) {
    if(this.tokenstorage.hasRole(ROLES.QUALITE) && post.roles.some(role => role.name === 'Admin')){
     return  false;
    }
    return true;
  }
}
