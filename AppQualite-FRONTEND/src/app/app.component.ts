import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd } from "@angular/router";
import { AuthGuard } from "./Auth/guard/auth.guard";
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
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {

  userConnected: UserInfo | null = null;
  private routerSubscription: Subscription = new Subscription();

  constructor(
    public router: Router,
    private authGuard: AuthGuard
  ) {}

  ngOnInit(): void {
    // Attendre l'initialisation de Keycloak avant de charger les infos utilisateur
    this.waitForKeycloakInit();

    // Écouter les changements de route pour mettre à jour l'état
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        console.log('Route changed to:', event.url);
        // Délai pour s'assurer que l'authentification est synchronisée
        setTimeout(() => {
          this.loadUserInfo();
        }, 100);
      });
  }

  ngOnDestroy(): void {
    // Nettoyer les subscriptions
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  private waitForKeycloakInit(): void {
    // Vérifier de manière récursive si Keycloak est initialisé
    const checkKeycloakStatus = () => {
      const loginStatus = this.authGuard.isUserLoggedIn();

      if (loginStatus !== undefined) {
        // Keycloak est initialisé, charger les infos
        this.loadUserInfo();
      } else {
        // Keycloak pas encore initialisé, réessayer dans 100ms
        console.log('⏳ App - Attente initialisation Keycloak...');
        setTimeout(checkKeycloakStatus, 100);
      }
    };

    checkKeycloakStatus();
  }

  /**
   * Charge les informations utilisateur depuis Keycloak
   */
  private loadUserInfo(): void {
    try {
      const loginStatus = this.authGuard.isUserLoggedIn();

      if (loginStatus === true) {
        this.userConnected = this.authGuard.getUserInfo();
/*        console.log('User connected:', this.userConnected);
        console.log('User roles:', this.userConnected?.roles);*/
      } else if (loginStatus === false) {
        this.userConnected = null;
   /*     console.log('User not connected');*/
      } else {
        console.log('⏳ Keycloak still initializing...');
        // Réessayer si Keycloak n'est pas encore initialisé
        setTimeout(() => this.loadUserInfo(), 100);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des informations utilisateur:', error);
      this.userConnected = null;
    }
  }

  /**
   * Vérifie si l'utilisateur est connecté
   */
  isUserLoggedIn(): boolean {
    const status = this.authGuard.isUserLoggedIn();
    return status === true;
  }

  /**
   * Détermine si la route actuelle doit masquer la navbar/sidebar
   * Avec Keycloak, ces routes n'existent plus car gérées par Keycloak
   */
  isLoginRoute(): boolean {
    // Avec Keycloak, on n'a plus besoin de masquer l'interface
    // car l'utilisateur sera automatiquement redirigé vers Keycloak s'il n'est pas connecté
    const currentUrl = this.router.url;
    const hiddenRoutes = ['/login', '/Login'];
    return hiddenRoutes.includes(currentUrl);
  }

  /**
   * Méthode pour forcer le rafraîchissement des infos utilisateur
   * Utile après des changements de rôles côté Keycloak
   */
  refreshUserInfo(): void {
    if (this.authGuard.isUserLoggedIn() === true) {
      // Recharger les données depuis le token Keycloak
      this.userConnected = this.authGuard.getUserInfo();
    }
  }

  /**
   * Méthode de déconnexion
   */
  async logout(): Promise<void> {
    try {
      await this.authGuard.logout();
      this.userConnected = null;
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    }
  }

  /**
   * Vérifie si l'utilisateur a un rôle spécifique
   */
  hasRole(role: string): boolean {
    return this.authGuard.hasRole(role);
  }

  /**
   * Récupère le nom d'affichage de l'utilisateur
   */
  get displayName(): string {
    if (this.userConnected) {
      if (this.userConnected.firstName && this.userConnected.lastName) {
        return `${this.userConnected.firstName} ${this.userConnected.lastName}`;
      }
      return this.userConnected.username || 'Utilisateur';
    }
    return 'Utilisateur';
  }

  /**
   * Récupère le rôle principal de l'utilisateur
   */
  get primaryRole(): string {
    if (this.userConnected && this.userConnected.roles && this.userConnected.roles.length > 0) {
      return this.userConnected.roles[0];
    }
    return 'Utilisateur';
  }

  /**
   * Méthode de débogage pour afficher les informations complètes
   */
  debugInfo(): void {
    console.log('=== APP DEBUG INFO ===');
    console.log('User connected:', this.userConnected);
    console.log('Login status:', this.isUserLoggedIn());
    this.authGuard.debugUserInfo();
    console.log('=====================');
  }
}
