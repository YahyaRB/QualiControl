import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../environments/environment";
import { AuthGuard } from "../Auth/guard/auth.guard";

const AUTH_API = 'role';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class RoleService {

  constructor(
    private http: HttpClient,
    private authGuard: AuthGuard
  ) {}

  // ========== MÉTHODES API BACKEND ==========

  /**
   * Récupère tous les rôles depuis le backend
   */
  getAllRoles(): Observable<any> {
    return this.http.get(`${environment.apiUrl}${AUTH_API}/ListeRoles`);
  }

  /**
   * Récupère un rôle par nom depuis le backend
   */
  getRoleByName(name: string): Observable<any> {
    return this.http.get<any>(
      `${environment.apiUrl}${AUTH_API}/roleByUserName/${name}`,
      httpOptions
    );
  }

  // ========== MÉTHODES DE VÉRIFICATION KEYCLOAK ==========

  /**
   * Vérifie si l'utilisateur a au moins un des rôles requis
   * @param roles Tableau de rôles à vérifier
   * @returns true si l'utilisateur a au moins un des rôles
   */
  hasRoleGroup(roles: string[]): boolean {
    if (!this.authGuard.isUserLoggedIn()) {
      return false;
    }

    // Récupérer les rôles de l'utilisateur depuis Keycloak
    const userRoles = this.authGuard.getUserRoles();

    if (!userRoles || userRoles.length === 0) {
      return false;
    }

    // Normaliser la casse pour la comparaison
    const normalizedUserRoles = userRoles.map(role => role.toUpperCase());
    const normalizedRequiredRoles = roles.map(role => role.toUpperCase());

    // Vérifier si l'utilisateur a au moins un des rôles requis
    return normalizedRequiredRoles.some(role =>
      normalizedUserRoles.includes(role)
    );
  }

  /**
   * Vérifie si l'utilisateur a un rôle spécifique
   * @param role Rôle à vérifier
   * @returns true si l'utilisateur a le rôle
   */
  hasRole(role: string): boolean {
    return this.authGuard.hasRole(role);
  }

  // ========== MÉTHODES UTILITAIRES ==========

  /**
   * Récupère tous les rôles de l'utilisateur connecté
   * @returns Tableau des rôles de l'utilisateur
   */
  getCurrentUserRoles(): string[] {
    if (!this.authGuard.isUserLoggedIn()) {
      return [];
    }
    return this.authGuard.getUserRoles();
  }

  /**
   * Vérifie si l'utilisateur est administrateur
   * @returns true si l'utilisateur a un rôle d'admin
   */
  isAdmin(): boolean {
    const adminRoles = ['ADMIN', 'SUPER_ADMIN', 'ADMINISTRATOR'];
    return this.hasRoleGroup(adminRoles);
  }

  /**
   * Vérifie si l'utilisateur peut gérer les utilisateurs
   * @returns true si l'utilisateur peut gérer les utilisateurs
   */
  canManageUsers(): boolean {
    const userManagementRoles = ['ADMIN', 'USER_MANAGER', 'SUPER_ADMIN'];
    return this.hasRoleGroup(userManagementRoles);
  }

  /**
   * Affiche les rôles de l'utilisateur pour le débogage
   */
  debugUserRoles(): void {
    if (this.authGuard.isUserLoggedIn()) {
      const userInfo = this.authGuard.getUserInfo();
      console.log('=== DEBUG ROLES ===');
      console.log('Utilisateur:', userInfo.username);
      console.log('Rôles Keycloak:', userInfo.roles);
      console.log('==================');
    } else {
      console.log('Utilisateur non connecté');
    }
  }

  /**
   * Récupère les informations complètes de l'utilisateur
   * @returns Informations utilisateur depuis Keycloak
   */
  getCurrentUserInfo(): any {
    if (!this.authGuard.isUserLoggedIn()) {
      return null;
    }
    return this.authGuard.getUserInfo();
  }
}
