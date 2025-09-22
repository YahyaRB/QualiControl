import {Component, OnChanges, OnInit, ViewChild} from '@angular/core';
import {Iuser} from "../../../Services/Interfaces/iuser";
import {Irole} from "../../../Services/Interfaces/irole";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {TokenStorageService} from "../../../Auth/services/token-storage.service";
import {UtilisateurService} from "../../../Services/utilisateur.service";
import {NotificationService} from "../../../Services/notification.service";
import {ServService} from "../../../Services/serv.service";
import {FormBuilder} from "@angular/forms";
import {RoleService} from "../../../Services/role.service";
import {SortService} from "../../../Services/sort.service";
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE} from "../../../Roles";
import { ROLES_UTILISATEUR } from '../../../Roles';
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {IndicateurService} from "../../../Services/indicateur.service";
import {AuthService} from "../../../Auth/services/auth.service";

@Component({
  selector: 'app-liste-indicateurs',
  templateUrl: './liste-indicateurs.component.html',
  styleUrls: ['./liste-indicateurs.component.css']
})
export class ListeIndicateursComponent implements OnInit,OnChanges {
  @ViewChild(ListeIndicateursComponent) listeIndicateurs: ListeIndicateursComponent;
  POSTS;
  page: number = 1;
  count: number = 0;
  tableSize: number = 10;
  tableSizes: any = [5, 10, 15, 20];
  sort = { field: '', direction: 'asc' as 'asc' | 'desc' };
  pfiltre: any;
  indicateurSelected:Iindicateur=null;
  roles:Irole[]=[];
  services:Iservice[]=[];
  showSuccessAlert: boolean = false;
  successMessage: string = '';
currentUserServiceId: number;
  constructor(private tokenstorage: TokenStorageService,
              private userService: UtilisateurService,
              private notifyService: NotificationService,
              private indicateurService: IndicateurService,
              private authService: AuthService,
              private formBuilder: FormBuilder,
              private servService: ServService,
              private roleService: RoleService,
              private sortService: SortService) {

this.servService.getAll().subscribe(data=>
this.services=data
);

  }

  postList(): void {
    this.indicateurService.getAll().subscribe(data=>{
        this.POSTS=data.sort((a, b)=>b.id - a.id  );

    }

    );

  }
  //
  getFilteredPosts(): any[] {
  // Si l'utilisateur est admin, on retourne tous les indicateurs
  if (this.hasRoleGroup(this.ROLES_ADMIN_QUALITE)) {
/*    console.log("data get in there =>", this.POSTS)*/
    return this.POSTS;
  }

  // Si c'est un simple utilisateur, on filtre les indicateurs de son service
  if (this.hasRoleGroup(this.ROLES_UTILISATEUR)) {
    return this.POSTS.filter(post => post.service.id === this.currentUserServiceId);
  }

  // Par défaut, on retourne rien ou un tableau vide
  return [];
}

  //


  ngOnChanges(): void {
    this.postList();
  }
  ngOnInit(): void {
    this.postList();
const currentUser = this.authService.getCurrentUser();
  this.currentUserServiceId = currentUser?.service?.id;

  }
  recupIndicateur(indicateur: Iindicateur) {
    this.indicateurSelected=indicateur;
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
    protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
}
