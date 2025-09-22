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
import {ROLES_ADMIN, ROLES_ADMIN_QUALITE, ROLES_ALL} from "../../../Roles";
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {IndicateurService} from "../../../Services/indicateur.service";
import {Idetailindicateur} from "../../../Services/Interfaces/idetailindicateur";
import {DetailindicateurService} from "../../../Services/detailindicateur.service";
import { AuthService } from 'src/app/Auth/services/auth.service';
import { ROLES_UTILISATEUR } from '../../../Roles';


@Component({
  selector: 'app-liste-detail-indicateurs',
  templateUrl: './liste-detail-indicateurs.component.html',
  styleUrls: ['./liste-detail-indicateurs.component.css']
})
export class ListeDetailIndicateursComponent implements OnInit,OnChanges {
  @ViewChild(ListeDetailIndicateursComponent) ListeDetailIndicateurs: ListeDetailIndicateursComponent;
  POSTS;
  page: number = 1;
  count: number = 0;
  tableSize: number = 10;
  tableSizes: any = [5, 10, 15, 20];
  sort = { field: '', direction: 'asc' as 'asc' | 'desc' };
  pfiltre: any;
  detIndicateurSelected:Idetailindicateur=null;
  services:Iservice[]=[];
  showSuccessAlert: boolean = false;
  successMessage: string = '';
currentUserServiceId: string;
  constructor(private detIndicateurService: DetailindicateurService,
              private servService: ServService,
              private roleService: RoleService,
              private authService: AuthService,
              private sortService: SortService) {

    this.servService.getAll().subscribe(data=>
      this.services=data
    );
  }

  postList(): void {
    this.detIndicateurService.getAll().subscribe(data=>
      this.POSTS=data

    );

  }

   getFilteredPosts(): any[] {
  // Si l'utilisateur est admin, on retourne tous les indicateurs
  if (this.hasRoleGroup(ROLES_ALL)) {

    return this.POSTS;
  }

  // Si c'est un simple utilisateur, on filtre les indicateurs de son service
  if (this.hasRoleGroup(ROLES_ALL)) {
    return this.POSTS.filter(post => post.indicateur.service.libelle === this.currentUserServiceId);
  }

  // Par défaut, on retourne rien ou un tableau vide
  return [];
}

  ngOnChanges(): void {
    this.postList();

  }
  ngOnInit(): void {
    this.postList();
const currentUser = this.authService.getCurrentUser();
  this.currentUserServiceId = currentUser?.service?.libelle;

  }
  recupService(detIndicateurSelected: Idetailindicateur) {
    this.detIndicateurSelected=detIndicateurSelected;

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
    protected readonly ROLES_ALL = ROLES_ALL;
}
