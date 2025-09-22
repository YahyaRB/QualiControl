import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AcceuilComponent } from "./Components/acceuil/acceuil.component";
import { AuthGuard } from "./Auth/guard/auth.guard";

import {ROLES_ADMIN, ROLES_ADMIN_QUALITE, ROLES_ADMINISTRATION, ROLES_ALL} from '../app/Roles';
import { ListeServicesComponent } from "./Components/Services/liste-services/liste-services.component";
import { ListeIndicateursComponent } from "./Components/Indicateurs/liste-indicateurs/liste-indicateurs.component";
import { ListeDetailIndicateursComponent } from "./Components/DetailIndicateurs/liste-detail-indicateurs/liste-detail-indicateurs.component";
import { ListeValeurIndicateursComponent } from "./Components/ValeurIndicateurs/liste-valeur-indicateurs/liste-valeur-indicateurs.component";
import { ChartIndicateurComponent } from "./Components/ValeurIndicateurs/chart-indicateur/chart-indicateur.component";
import { ExportAllIndicateursComponent } from "./Components/export-all-indicateurs/export-all-indicateurs.component";
import { ListeJournalAmeliorationComponent } from './Components/Journaux-amelioration/liste-journal-amelioration/liste-journal-amelioration.component';
import { ExportAllJournalComponent } from './Components/ExportJournals/export-all-journal/export-all-journal.component';
import {ListeUtilisateursComponent} from "./Components/Utilisateurs/liste-utilisateurs/liste-utilisateurs.component";

const routes: Routes = [
  // Route par défaut - Keycloak gérera l'authentification
  {
    path: '',
    redirectTo: '/Acceuil',
    pathMatch: 'full'
  },

  // Pages principales
  {
    path: 'Acceuil',
    component: AcceuilComponent,
    canActivate: [AuthGuard]
  },

  // Administration - Réservé aux rôles ADMIN
  {
    path: 'Utilisateurs',
    component: ListeUtilisateursComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ADMIN }
  },

  // Administration générale - Réservé aux rôles ADMINISTRATION
  {
    path: 'Services',
    component: ListeServicesComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ADMINISTRATION }
  },
  {
    path: 'Indicateurs',
    component: ListeIndicateursComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ADMINISTRATION }
  },
  {
    path: 'DetailIndicateurs',
    component: ListeDetailIndicateursComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ALL }
  },
  {
    path: 'ExportIndicateurs',
    component: ExportAllIndicateursComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ADMINISTRATION }
  },

  // Gestion des valeurs et journaux
  {
    path: 'ValeursIndicateur',
    component: ListeValeurIndicateursComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ALL }
  },
  {
    path: 'JournauxAmelioration',
    component: ListeJournalAmeliorationComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ADMIN_QUALITE }
  },

  // Charts et exports
  {
    path: 'chartIndicateur/:id',
    component: ChartIndicateurComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'ExporterAllJournal',
    component: ExportAllJournalComponent,
    canActivate: [AuthGuard],
    data: { expectedRoles: ROLES_ADMINISTRATION }
  },

  // Redirection pour toutes les routes non trouvées
  {
    path: '**',
    redirectTo: '/Acceuil'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { useHash: true })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
