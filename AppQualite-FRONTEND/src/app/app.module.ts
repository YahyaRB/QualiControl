import {APP_INITIALIZER, NgModule} from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import { FooterComponent } from './Menus/footer/footer.component';
import { NavbarComponent } from './Menus/navbar/navbar.component';
import { SwitcherComponent } from './Menus/switcher/switcher.component';
import { PsearchPipe } from './pipes/psearch.pipe';
import { AcceuilComponent } from './Components/acceuil/acceuil.component';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatNativeDateModule } from '@angular/material/core'; // si tu utilises Date classique
import {HashLocationStrategy, LocationStrategy, registerLocaleData} from "@angular/common";
import {HTTP_INTERCEPTORS, HttpClientModule} from "@angular/common/http";
import {NgxPaginationModule} from "ngx-pagination";
import {ToastrModule} from "ngx-toastr";
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";
import {NgSelectModule} from "@ng-select/ng-select";


import {FormatNumberPipe} from "./format-number.pipe";
import { ListeDetailIndicateursComponent } from './Components/DetailIndicateurs/liste-detail-indicateurs/liste-detail-indicateurs.component';
import { AddDetailIndicateurComponent } from './Components/DetailIndicateurs/add-detail-indicateur/add-detail-indicateur.component';
import { UpdateDetailIndicateurComponent } from './Components/DetailIndicateurs/update-detail-indicateur/update-detail-indicateur.component';
import { DeleteDetailIndicateurComponent } from './Components/DetailIndicateurs/delete-detail-indicateur/delete-detail-indicateur.component';
import { ListeValeurIndicateursComponent } from './Components/ValeurIndicateurs/liste-valeur-indicateurs/liste-valeur-indicateurs.component';
import { AddValeurIndicateurComponent } from './Components/ValeurIndicateurs/add-valeur-indicateur/add-valeur-indicateur.component';
import { UpdateValeurIndicateurComponent } from './Components/ValeurIndicateurs/update-valeur-indicateur/update-valeur-indicateur.component';
import { DeleteValeurIndicateurComponent } from './Components/ValeurIndicateurs/delete-valeur-indicateur/delete-valeur-indicateur.component';
import { ListeServicesComponent } from './Components/Services/liste-services/liste-services.component';
import { AddServiceComponent } from './Components/Services/add-service/add-service.component';
import { UpdateServiceComponent } from './Components/Services/update-service/update-service.component';
import { DeleteServiceComponent } from './Components/Services/delete-service/delete-service.component';
import { ListeIndicateursComponent } from './Components/Indicateurs/liste-indicateurs/liste-indicateurs.component';
import { AddIndicateurComponent } from './Components/Indicateurs/add-indicateur/add-indicateur.component';
import { UpdateIndicateurComponent } from './Components/Indicateurs/update-indicateur/update-indicateur.component';
import { DeleteIndicateurComponent } from './Components/Indicateurs/delete-indicateur/delete-indicateur.component';
import { SidebarComponent } from './Menus/sidebar/sidebar.component';
import { InfoExportIndicateurComponent } from './Components/ExportIndicateurs/info-export-indicateur/info-export-indicateur.component';
import { ChartIndicateurComponent } from './Components/ValeurIndicateurs/chart-indicateur/chart-indicateur.component';
import {NgApexchartsModule} from "ng-apexcharts";
import { ExportAllIndicateursComponent } from './Components/export-all-indicateurs/export-all-indicateurs.component';
import { InfoExportIndicateurPdfComponent } from './Components/ValeurIndicateurs/info-export-indicateur-pdf/info-export-indicateur-pdf.component';
import {MatButtonModule} from "@angular/material/button";
import {MatDialogModule} from "@angular/material/dialog";
import {MatIconModule} from "@angular/material/icon";
import { InfoExportPdfIndicateurComponent } from './Components/ExportIndicateurs/info-export-pdf-indicateur/info-export-pdf-indicateur.component';
import { AddJournalAmeliorationComponent } from './Components/Journaux-amelioration/add-journal-amelioration/add-journal-amelioration.component';
import { UpdateJournalAmeliorationComponent } from './Components/Journaux-amelioration/update-journal-amelioration/update-journal-amelioration.component';
import { ListeJournalAmeliorationComponent } from './Components/Journaux-amelioration/liste-journal-amelioration/liste-journal-amelioration.component';
import { DeleteJournalAmeliorationComponent } from './Components/Journaux-amelioration/delete-journal-amelioration/delete-journal-amelioration.component';
import { MatStepperModule } from '@angular/material/stepper';
import { InfoExportJournalComponent } from './Components/ExportJournals/info-export-journal/info-export-journal.component';
import { ExportAllJournalComponent } from './Components/ExportJournals/export-all-journal/export-all-journal.component';
import { JournalDetailsComponent } from './Components/Journaux-amelioration/journal-details/journal-details.component';
import { TruncateWordsPipe } from './pipes/truncate-words.pipe';
import { ExportJournalsPdfComponent } from './Components/ExportJournals/export-journals-pdf/export-journals-pdf.component';
import {KeycloakAngularModule, KeycloakService} from "keycloak-angular";
import {ListeUtilisateursComponent} from "./Components/Utilisateurs/liste-utilisateurs/liste-utilisateurs.component";
import {AddUserComponent} from "./Components/Utilisateurs/add-user/add-user.component";
import {UpdateUserComponent} from "./Components/Utilisateurs/update-user/update-user.component";
import {AuthInterceptor} from "./Auth/services/auth-interceptor";
import {DeleteUserComponent} from "./Components/Utilisateurs/delete-user/delete-user.component";

// function initializeKeycloak(keycloak: KeycloakService) {
//   return () =>
//     keycloak.init({
//       config: {
//         url: 'http://192.168.77.138:8080',
//         realm: 'RB-realm',
//         clientId: 'FrontEnd_QualiControl_test'
//       },
//       initOptions: {
//         onLoad: 'login-required',
//         silentCheckSsoRedirectUri:
//           window.location.origin + '/assets/silent-check-sso.html'
//       },
//     });
// }



function initializeKeycloak(keycloak: KeycloakService) {
  return () =>
    keycloak.init({
      config: {
        url: 'http://192.168.77.21:8081',
        realm: 'RB-realm',
        clientId: 'Client_QualiControl'
      },
      initOptions: {
        onLoad: 'login-required',
        checkLoginIframe: false, // Recommandé pour éviter les problèmes iframe
        silentCheckSsoRedirectUri:
          window.location.origin + '/assets/silent-check-sso.html'
      },
    });
}



@NgModule({
    declarations: [
        AppComponent,
        FormatNumberPipe,
        FooterComponent,
        NavbarComponent,
        SwitcherComponent,
        PsearchPipe,
        AcceuilComponent,
        ListeDetailIndicateursComponent,
        AddDetailIndicateurComponent,
        UpdateDetailIndicateurComponent,
        DeleteDetailIndicateurComponent,
        ListeValeurIndicateursComponent,
        AddValeurIndicateurComponent,
        UpdateValeurIndicateurComponent,
        DeleteValeurIndicateurComponent,
        ListeServicesComponent,
        AddServiceComponent,
        UpdateServiceComponent,
        DeleteServiceComponent,
        ListeIndicateursComponent,
        AddIndicateurComponent,
        UpdateIndicateurComponent,
        DeleteIndicateurComponent,
        SidebarComponent,
        InfoExportIndicateurComponent,
        ChartIndicateurComponent,
        ExportAllIndicateursComponent,
        InfoExportIndicateurPdfComponent,
        InfoExportPdfIndicateurComponent,
        AddJournalAmeliorationComponent,
        UpdateJournalAmeliorationComponent,
        ListeJournalAmeliorationComponent,
        DeleteJournalAmeliorationComponent,
        InfoExportJournalComponent,
        ExportAllJournalComponent,
        JournalDetailsComponent,
        TruncateWordsPipe,
        ExportJournalsPdfComponent,
        ListeUtilisateursComponent,
        AddUserComponent,
        UpdateUserComponent,
        DeleteUserComponent,
    ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NgxPaginationModule,
    NgSelectModule,
    ToastrModule.forRoot(),
    BrowserAnimationsModule,
    MatDatepickerModule,
    MatInputModule,
    MatFormFieldModule,
    MatNativeDateModule,
    NgApexchartsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    ReactiveFormsModule,
    KeycloakAngularModule,
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true },
    {
      provide: APP_INITIALIZER,
      useFactory: initializeKeycloak, // onLoad: 'login-required', checkLoginIframe: false, silentCheckSsoRedirectUri...
      multi: true,
      deps: [KeycloakService]
    }
  ],


  bootstrap: [AppComponent]
})
export class AppModule { }

