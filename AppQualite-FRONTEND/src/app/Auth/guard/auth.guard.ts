import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot
} from '@angular/router';
import { KeycloakAuthGuard, KeycloakService } from 'keycloak-angular';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard extends KeycloakAuthGuard {

  constructor(
    protected override readonly router: Router,
    protected readonly keycloak: KeycloakService
  ) {
    super(router, keycloak);
  }

  public async isAccessAllowed(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean> {

    // Vérifier l'authentification Keycloak
    if (!this.authenticated) {
      console.log('❌ Utilisateur non authentifié, redirection vers Keycloak');
      await this.keycloak.login({
        redirectUri: window.location.origin + state.url
      });
      return false;
    }

    // Récupérer les rôles requis depuis la route
    const requiredRoles = route.data['expectedRoles'] || route.data['roles'] || [];

    // Si aucun rôle requis, autoriser l'accès
    if (requiredRoles.length === 0) {
      console.log('✅ Aucun rôle requis pour cette route');
      return true;
    }

    // Vérifier les permissions avec les rôles Keycloak
    return this.hasRequiredRoles(requiredRoles);
  }

  private hasRequiredRoles(requiredRoles: string[]): boolean {
    // Récupérer les rôles Keycloak de l'utilisateur
    const userRoles = this.getBusinessRoles();

    if (!userRoles || userRoles.length === 0) {
      console.log('❌ Aucun rôle métier trouvé pour l\'utilisateur');
      return false;
    }

    // Normaliser la casse pour la comparaison
    const normalizedUserRoles = userRoles.map(role => role.toUpperCase().trim());
    const normalizedRequiredRoles = requiredRoles.map(role => role.toUpperCase().trim());

    console.log('🔍 Vérification des rôles requis:', {
      requiredRoles: normalizedRequiredRoles,
      userRoles: normalizedUserRoles
    });

    // Vérifier si l'utilisateur a au moins un des rôles requis
    const hasRequiredRole = normalizedRequiredRoles.some(role =>
      normalizedUserRoles.includes(role)
    );

    if (hasRequiredRole) {
      console.log('✅ Accès autorisé avec les rôles:', userRoles);
      return true;
    }

    // Vérifier les rôles super-admin
    const superAdminRoles = ['ADMIN', 'ROLE_ADMIN', 'SUPER_ADMIN'];
    const isSuperAdmin = superAdminRoles.some(role =>
      normalizedUserRoles.includes(role.toUpperCase())
    );

    if (isSuperAdmin) {
      console.log('✅ Accès autorisé via rôle super-admin:', userRoles);
      return true;
    }

    console.log('❌ Accès refusé. Rôles requis:', requiredRoles);
    console.log('❌ Rôles utilisateur:', userRoles);

    return false;
  }

  // Méthodes utilitaires
  public hasRole(roleName: string): boolean {
    const userRoles = this.getBusinessRoles().map(role => role.toUpperCase().trim());
    const normalizedRoleName = roleName.toUpperCase().trim();

    const hasRole = userRoles.includes(normalizedRoleName);



    return hasRole;
  }

  public getUserRoles(): string[] {
    return this.getBusinessRoles();
  }

  public getUserInfo(): any {
    try {
      const token = this.keycloak.getKeycloakInstance().tokenParsed;
      const businessRoles = this.getBusinessRoles();

      const userInfo = {
        username: token?.['preferred_username'] || token?.['sub'],
        email: token?.['email'],
        firstName: token?.['given_name'],
        lastName: token?.['family_name'],
        roles: businessRoles
      };

      /*console.log('📋 Informations utilisateur récupérées:', userInfo);*/

      return userInfo;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des infos utilisateur:', error);
      return {
        username: 'unknown',
        email: '',
        firstName: '',
        lastName: '',
        roles: []
      };
    }
  }

  private getBusinessRoles(): string[] {
    try {
      const allRoles = this.roles || [];

    /*  console.log('🔍 Tous les rôles Keycloak:', allRoles);
*/
      // Filtrer les rôles système Keycloak
      const systemRoles = [
        'manage-account',
        'manage-account-links',
        'view-profile',
        'default-roles-agileo-realm',
        'offline_access',
        'uma_authorization'
      ];

      const businessRoles = allRoles.filter(role => {
        const lowerRole = role.toLowerCase();
        return !systemRoles.includes(lowerRole) &&
          !lowerRole.startsWith('default-roles-') &&
          !lowerRole.startsWith('realm-') &&
          lowerRole !== 'offline_access' &&
          lowerRole !== 'uma_authorization';
      });

     /* console.log('✅ Rôles métier filtrés:', businessRoles);*/

      return businessRoles;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des rôles métier:', error);
      return [];
    }
  }

  public isUserLoggedIn(): boolean {
    try {
      const isLoggedIn = this.authenticated;
    /*  console.log('🔐 Statut de connexion:', isLoggedIn);*/

      // Retourner undefined si Keycloak n'est pas encore initialisé
      if (isLoggedIn === undefined || isLoggedIn === null) {
     /*   console.log('⏳ Keycloak pas encore initialisé');*/
        return undefined as any; // Indique que l'initialisation n'est pas terminée
      }

      return isLoggedIn;
    } catch (error) {
      console.error('❌ Erreur lors de la vérification du statut de connexion:', error);
      return false;
    }
  }

  public async logout(): Promise<void> {
    try {
      console.log('🚪 Déconnexion en cours...');
      await this.keycloak.logout();
    } catch (error) {
      console.error('❌ Erreur lors de la déconnexion:', error);
      throw error;
    }
  }

  // Méthode de debug pour afficher toutes les informations
  public debugUserInfo(): void {
    console.log('=== DEBUG USER INFO ===');
    console.log('Authenticated:', this.authenticated);
    console.log('All roles:', this.roles);
    console.log('Business roles:', this.getBusinessRoles());
    console.log('User info:', this.getUserInfo());
    console.log('Token:', this.keycloak.getKeycloakInstance().tokenParsed);
    console.log('======================');
  }
}
