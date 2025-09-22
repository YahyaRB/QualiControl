import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from "@angular/router";
import { AuthGuard } from "../../Auth/guard/auth.guard";
import { UpperCasePipe } from "@angular/common";
import { ROLES_ADMIN, ROLES_ADMIN_QUALITE, ROLES_ADMINISTRATION } from "../../Roles";
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import {TokenStorageService} from "../../Auth/services/token-storage.service";

// Interface pour les données utilisateur depuis Keycloak
interface UserInfo {
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit, OnDestroy {

  userInfo: UserInfo | null = null;
  private routerSubscription: Subscription = new Subscription();

  constructor(
    private router: Router,
    private authGuard: AuthGuard,
    private tokenstorage:TokenStorageService
  ) {}

  ngOnInit() {
    this.loadUserInfo();

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        if (!this.userInfo && this.authGuard.isUserLoggedIn()) {
          this.loadUserInfo();
        }
      });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  private loadUserInfo() {
    try {

      const loginStatus = this.authGuard.isUserLoggedIn();

      if (loginStatus === true) {
        this.userInfo = this.authGuard.getUserInfo();

        if (!this.userInfo || !this.userInfo.roles) {
          setTimeout(() => {
            if (this.authGuard.isUserLoggedIn()) {
              this.userInfo = this.authGuard.getUserInfo();
              console.log('Navbar - User info rechargé:', this.userInfo);
            }
          }, 500);
        }
      } else if (loginStatus === false) {
        this.userInfo = null;
      } else {
        // Keycloak pas encore initialisé, réessayer
        setTimeout(() => this.loadUserInfo(), 100);
      }
    } catch (error) {
      console.error('Navbar - Erreur chargement user info:', error);
      this.userInfo = null;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.authGuard.logout();
      this.userInfo = null;
      this.router.navigate(['/']); // Keycloak gérera la redirection
    } catch (error) {
      console.error('Navbar - Erreur lors de la déconnexion:', error);
    }
  }

  hasRoleGroup(rolesToCheck: string[]): boolean {
    if (!this.userInfo || !this.userInfo.roles) {
      return false;
    }

    // Vérifier si l'utilisateur a au moins un des rôles requis
    const userRoles = this.userInfo.roles.map(role => role.toUpperCase());
    const requiredRoles = rolesToCheck.map(role => role.toUpperCase());

    return requiredRoles.some(role => userRoles.includes(role));
  }

  hasRole(roleToCheck: string): boolean {
    if (!this.userInfo || !this.userInfo.roles) {
      return false;
    }

    const userRoles = this.userInfo.roles.map(role => role.toUpperCase());
    return userRoles.includes(roleToCheck.toUpperCase());
  }

  // Getters pour la compatibilité avec le template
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
      // Nettoyer le rôle pour l'affichage
      let role = this.userInfo.roles[0];
      if (role.startsWith('ROLE_')) {
        role = role.substring(5);
      }
      return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
    }
    return 'Utilisateur';
  }

  get userEmail(): string {
    return this.userInfo?.email || '';
  }

  get userRoles(): string[] {
    return this.userInfo?.roles || [];
  }

  refreshUserInfo(): void {
    this.loadUserInfo();
  }


  get isUserDataReady(): boolean {
    return !!(this.userInfo && this.userInfo.roles && this.userInfo.roles.length > 0);
  }

  protected readonly UpperCasePipe = UpperCasePipe;
  protected readonly ROLES_ADMINISTRATION = ROLES_ADMINISTRATION;
  protected readonly ROLES_ADMIN = ROLES_ADMIN;
  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
}
