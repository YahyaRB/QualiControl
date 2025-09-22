import {Component, OnChanges, OnInit, ViewChild} from '@angular/core';
import {Iindicateur} from "../../../Services/Interfaces/iindicateur";
import {Irole} from "../../../Services/Interfaces/irole";
import {Iservice} from "../../../Services/Interfaces/iservice";
import {TokenStorageService} from "../../../Auth/services/token-storage.service";
import {UtilisateurService} from "../../../Services/utilisateur.service";
import {NotificationService} from "../../../Services/notification.service";
import {IndicateurService} from "../../../Services/indicateur.service";
import {FormBuilder} from "@angular/forms";
import {ServService} from "../../../Services/serv.service";
import {RoleService} from "../../../Services/role.service";
import {SortService} from "../../../Services/sort.service";
import {ValeurindicateurService} from "../../../Services/valeurindicateur.service";
import {Ivaleurindicateur} from "../../../Services/Interfaces/ivaleurindicateur";
import {ExportIndicateursService} from "../../../Services/export-indicateurs.service";
import {ROLES_UTILISATEUR, ROLES_ALL,ROLES_ADMIN_QUALITE} from '../../../Roles';
import { data } from 'jquery';
import { AuthService } from 'src/app/Auth/services/auth.service';

@Component({
  selector: 'app-liste-valeur-indicateurs',
  templateUrl: './liste-valeur-indicateurs.component.html',
  styleUrls: ['./liste-valeur-indicateurs.component.css']
})
export class ListeValeurIndicateursComponent  implements OnInit,OnChanges {
  @ViewChild(ListeValeurIndicateursComponent) ListeValeurIndicateurs: ListeValeurIndicateursComponent;
  POSTS;
  page: number = 1;
  count: number = 0;
  tableSize: number = 10;
  tableSizes: any = [5, 10, 15, 20];
  sort = { field: '', direction: 'asc' as 'asc' | 'desc' };
  pfiltre: any;
  valeurIndicateurSelected:Ivaleurindicateur=null;
  roles:Irole[]=[];
  services:Iservice[]=[];
  showSuccessAlert: boolean = false;
  successMessage: string = '';
  EXEL = 'excel';
  PDF = 'pdf';
   currentUserServiceId: string;
  constructor(private tokenstorage: TokenStorageService,
              private userService: UtilisateurService,
              private notifyService: NotificationService,
              private indicateurService: IndicateurService,
              private formBuilder: FormBuilder,
              private servService: ServService,
              private exportService: ExportIndicateursService,
              private valeursIndicateurService:ValeurindicateurService,
              private roleService: RoleService,
              private authService: AuthService,
              private sortService: SortService) {

    this.servService.getAll().subscribe(data=>
      this.services=data
    );
  }

  postList(): void {
    this.valeursIndicateurService.getAll().subscribe(data=>
      this.POSTS=data
    );
  }
   getFilteredPosts(): any[] {
  // Si l'utilisateur est admin, on retourne tous les indicateurs
  if (this.hasRoleGroup(this.ROLES_ALL)) {
    return this.POSTS;
  }

  // Si c'est un simple utilisateur, on filtre les indicateurs de son service
  if (this.hasRoleGroup(this.ROLES_UTILISATEUR)) {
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
  recupService(valeurIndicateurSelected: Ivaleurindicateur) {
    this.valeurIndicateurSelected=valeurIndicateurSelected;

  }
  onTableDataChange(event: any) {
    this.page = event;
    this.postList();
  }
  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }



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

  protected readonly ROLES_ALL = ROLES_ALL;
  protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;

}
