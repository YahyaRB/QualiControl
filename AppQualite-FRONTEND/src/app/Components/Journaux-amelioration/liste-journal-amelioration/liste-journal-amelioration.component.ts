import { Component, OnChanges, OnInit } from '@angular/core';
import { IImprovementJournal } from 'src/app/Services/Interfaces/iimprovementjournal';
import { JournalAmeliorationService } from 'src/app/Services/journal-amelioration.service';
import { Iservice } from 'src/app/Services/Interfaces/iservice';
import { ServService } from 'src/app/Services/serv.service';
import { RoleService } from 'src/app/Services/role.service';
import { ROLES_ADMIN_QUALITE } from 'src/app/Roles';
import { SortService } from 'src/app/Services/sort.service';
import { ROLES_UTILISATEUR } from '../../../Roles';
import {AuthService} from "../../../Auth/services/auth.service";
@Component({
  selector: 'app-liste-journal-amelioration',
  templateUrl: './liste-journal-amelioration.component.html',
  styleUrls: ['./liste-journal-amelioration.component.css']
})
export class ListeJournalAmeliorationComponent implements OnInit, OnChanges{
   page: number = 1;
  count: number = 0;
  tableSize: number = 10;
  tableSizes: any = [5, 10, 15, 20];
  sort = { field: '', direction: 'asc' as 'asc' | 'desc' };
  pfiltre: any;
  journals: IImprovementJournal[]=[];
  services:Iservice[]=[];
  errorMessage: string="";
   showSuccessAlert: boolean = false;
   successMessage: string = '';
  journalSelected: IImprovementJournal = null;
  currentUserServiceId: string;
    constructor(private journalService: JournalAmeliorationService, private servService: ServService,
        private roleService: RoleService,
        private sortService: SortService,
         private authService: AuthService,
      
    ) {
      this.servService.getAll().subscribe(data=>
      this.services=data
    );
    }
     postList(): void {
    this.journalService.getAll().subscribe(data=>{
        this.journals=data
        console.log(this.journals)
    }
    );
  }
   getFilteredPosts(): any[] {
  // Si l'utilisateur est admin, on retourne tous les indicateurs
  if (this.hasRoleGroup(this.ROLES_ADMIN_QUALITE)) {
    return this.journals;
  }

  // Si c'est un simple utilisateur, on filtre les indicateurs de son service
  if (this.hasRoleGroup(this.ROLES_UTILISATEUR)) {
    return this.journals.filter(post => post.serviceLibelle === this.currentUserServiceId);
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
  loadJournals(): void {
    this.journalService.getAll().subscribe({
      next: (data) => {
        this.journals = data;
        console.log(" Les journaux"+this.journals)
      },
      error: (err) => {
        this.errorMessage = 'Erreur lors du chargement des journaux.';
        console.error(err);
      }
    });
  }
  recupJournal(journalSelected: IImprovementJournal) {
    this.journalSelected = journalSelected;
    console.log("Le journal selectionner"+this.journalSelected.id);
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
    this.sortService.sortColumn(this.journals, column);
  }
    onTableDataChange(event: any) {
    this.page = event;
    this.postList();
  }
    hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

 protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
   protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
}
