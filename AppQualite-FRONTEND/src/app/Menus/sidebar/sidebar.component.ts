import { Component, OnInit, OnDestroy } from '@angular/core';
import { UpperCasePipe } from "@angular/common";
import { AuthGuard } from "../../Auth/guard/auth.guard";
import { ROLES_ADMIN, ROLES_ADMINISTRATION, ROLES_CHANTIER, ROLES_ADMIN_QUALITE, hasAnyRole } from "../../Roles";
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

// Interface pour les données utilisateur depuis Keycloak
interface UserInfo {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit, OnDestroy {

  userInfo: UserInfo | null = null;
  private routerSubscription: Subscription = new Subscription();

  // États des menus déroulants
  administrationMenuOpen = false;
  indicateursMenuOpen = false;
  journauxMenuOpen = false;

  constructor(
    private authGuard: AuthGuard,
    private router: Router
  ) {}

  ngOnInit() {
    // Approche simple comme dans navbar
    if (this.authGuard.isUserLoggedIn()) {
      this.userInfo = this.authGuard.getUserInfo();
      console.log('✅ Sidebar - User info loaded:', this.userInfo);
    }

    // Initialiser l'état des menus basé sur la route actuelle
    this.initializeMenuState();

    // Écouter les changements de route
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        // Recharger les infos utilisateur si nécessaire
        if (this.authGuard.isUserLoggedIn() && !this.userInfo) {
          this.userInfo = this.authGuard.getUserInfo();
          console.log('🔄 Sidebar - User info rechargé après navigation:', this.userInfo);
        }
        this.initializeMenuState();
      });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  // Méthode simple pour vérifier les rôles (comme dans navbar)
  hasRoleGroup(rolesToCheck: string[]): boolean {
    if (!this.userInfo || !this.userInfo.roles) {
      return false;
    }

    // Vérifier si l'utilisateur a au moins un des rôles requis
    const userRoles = this.userInfo.roles.map(role => role.toUpperCase());
    const requiredRoles = rolesToCheck.map(role => role.toUpperCase());

    return requiredRoles.some(role => userRoles.includes(role));
  }

  // Méthode alternative utilisant AuthGuard
  hasRole(roleToCheck: string[]): boolean {
    if (!this.userInfo || !this.userInfo.roles) {
      return false;
    }
    return this.hasRoleGroup(roleToCheck);
  }

  // Méthodes spécifiques pour chaque section du menu
  canAccessAdministration(): boolean {
    return this.hasRoleGroup(ROLES_ADMINISTRATION);
  }

  canAccessUtilisateurs(): boolean {
    return this.hasRoleGroup(ROLES_ADMIN);
  }

  canAccessServices(): boolean {
    return this.hasRoleGroup(ROLES_ADMINISTRATION);
  }

  canAccessIndicateurs(): boolean {
    return this.hasRoleGroup(ROLES_ADMINISTRATION);
  }

  canAccessExportIndicateurs(): boolean {
    return this.hasRoleGroup(ROLES_ADMINISTRATION);
  }

  canAccessValeursIndicateur(): boolean {
    return this.hasRoleGroup(ROLES_ADMIN);
  }

  canAccessJournaux(): boolean {
    return this.hasRoleGroup(ROLES_ADMIN);
  }

  canAccessExportJournaux(): boolean {
    return this.hasRoleGroup(ROLES_ADMIN_QUALITE);
  }

  // === MÉTHODES DE NAVIGATION ===

  // Méthodes de gestion des menus déroulants
  toggleAdministrationMenu(): void {
    this.administrationMenuOpen = !this.administrationMenuOpen;
    console.log('🔽 Menu Administration:', this.administrationMenuOpen);
  }

  toggleIndicateursMenu(): void {
    this.indicateursMenuOpen = !this.indicateursMenuOpen;
    console.log('🔽 Menu Indicateurs:', this.indicateursMenuOpen);
  }

  toggleJournauxMenu(): void {
    this.journauxMenuOpen = !this.journauxMenuOpen;
    console.log('🔽 Menu Journaux:', this.journauxMenuOpen);
  }

  // Méthode de navigation améliorée
  navigateTo(route: string): void {
    console.log('🔗 Navigation vers:', route);

    try {
      // Fermer les menus après navigation
      this.administrationMenuOpen = false;
      this.indicateursMenuOpen = false;
      this.journauxMenuOpen = false;

      // Naviguer
      this.router.navigate([route]).then(success => {
        if (success) {
          console.log('✅ Navigation réussie vers:', route);
        } else {
          console.error('❌ Échec de la navigation vers:', route);
        }
      }).catch(error => {
        console.error('❌ Erreur navigation:', error);
      });
    } catch (error) {
      console.error('❌ Erreur critique navigation:', error);
    }
  }





  // Méthode pour vérifier si une route est active
  isRouteActive(route: string): boolean {
    return this.router.url === route;
  }

  // Méthode pour vérifier si un groupe de routes est actif
  isRouteGroupActive(routes: string[]): boolean {
    return routes.some(route => this.router.url.includes(route));
  }

  // Méthode d'initialisation des menus basée sur la route actuelle
  private initializeMenuState(): void {
    const currentUrl = this.router.url;

    // Ouvrir le bon menu selon la route actuelle
    if (currentUrl.includes('/Utilisateurs') || currentUrl.includes('/Services') || currentUrl.includes('/Indicateurs')) {
      this.administrationMenuOpen = true;
    } else if (currentUrl.includes('/ValeursIndicateur') || currentUrl.includes('/DetailIndicateurs')) {
      this.indicateursMenuOpen = true;
    } else if (currentUrl.includes('/JournauxAmelioration')) {
      this.journauxMenuOpen = true;
    }

    console.log('📍 Menu initial basé sur route:', currentUrl);
  }

  // === GETTERS (comme dans navbar) ===

  get displayName(): string {
    if (this.userInfo) {
      if (this.userInfo.firstName && this.userInfo.lastName) {
        return `${this.userInfo.firstName} ${this.userInfo.lastName}`;
      }
      return this.userInfo.username || 'Utilisateur';
    }
    return 'Utilisateur';
  }

  get primaryRole(): string {
    if (this.userInfo && this.userInfo.roles && this.userInfo.roles.length > 0) {
      return this.userInfo.roles[0];
    }
    return 'Utilisateur';
  }

  get userEmail(): string {
    return this.userInfo?.email || '';
  }

  // Getter pour vérifier si les données sont prêtes
  get isUserDataReady(): boolean {
    return !!(this.userInfo && this.userInfo.roles && this.userInfo.roles.length > 0);
  }

  // Méthodes de debug (optionnel)
  refreshUserInfo(): void {
    console.log('🔄 Rechargement forcé des infos utilisateur');
    if (this.authGuard.isUserLoggedIn()) {
      this.userInfo = this.authGuard.getUserInfo();
      console.log('✅ User info rechargé:', this.userInfo);
    }
  }

  debugSidebarInfo(): void {
    console.log('=== 🔧 DEBUG SIDEBAR SIMPLE ===');
    console.log('userInfo:', this.userInfo);
    console.log('isUserLoggedIn:', this.authGuard.isUserLoggedIn());
    console.log('authGuard.getUserInfo():', this.authGuard.getUserInfo());
    console.log('================================');
  }

  // Constantes des rôles
  protected readonly UpperCasePipe = UpperCasePipe;
  protected readonly ROLES_ADMINISTRATION = ROLES_ADMINISTRATION;
  protected readonly ROLES_CHANTIER = ROLES_CHANTIER;
  protected readonly ROLES_ADMIN = ROLES_ADMIN;
  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
}
