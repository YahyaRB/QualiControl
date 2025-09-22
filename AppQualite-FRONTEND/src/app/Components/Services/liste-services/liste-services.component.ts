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

@Component({
  selector: 'app-liste-services',
  templateUrl: './liste-services.component.html',
  styleUrls: ['./liste-services.component.css']
})
export class ListeServicesComponent implements OnInit,OnChanges {
  @ViewChild(ListeServicesComponent) ListeServices: ListeServicesComponent;
  POSTS;
  page: number = 1;
  count: number = 0;
  tableSize: number = 10;
  tableSizes: any = [5, 10, 15, 20];
  sort = { field: '', direction: 'asc' as 'asc' | 'desc' };
  pfiltre: any;
  serviceSelected:Iservice=null;
  roles:Irole[]=[];
  showSuccessAlert: boolean = false;
  successMessage: string = '';

  constructor(private tokenstorage: TokenStorageService,
              private userService: UtilisateurService,
              private notifyService: NotificationService,
              private servservice: ServService,
              private formBuilder: FormBuilder,
              private userservice: UtilisateurService,
              private roleService: RoleService,
              private sortService: SortService) {



  }

  postList(): void {
    this.servservice.getAll().subscribe(data=>{
        this.POSTS=data
        console.log(this.POSTS)
    }

    );
  }


  ngOnChanges(): void {
    this.postList();
  }
  ngOnInit(): void {
    this.postList();


  }
  recupService(service: Iservice) {
    this.serviceSelected=service;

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
}
