import { Injectable } from '@angular/core';
import { AuthGuard } from '../guard/auth.guard';

export interface CurrentUser {
  id?: number;
  username: string;
  email?: string;
  nom?: string;
  prenom?: string;
  roles: string[];
  service?: {
    id?: number;
    libelle: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private authGuard: AuthGuard) {}

  getCurrentUser(): CurrentUser | null {
    if (!this.authGuard.isUserLoggedIn()) {
      return null;
    }

    const userInfo = this.authGuard.getUserInfo();

    return {
      id: 1,
      username: userInfo.username || 'user',
      email: userInfo.email,
      nom: userInfo.lastName || '',
      prenom: userInfo.firstName || '',
      roles: userInfo.roles || [],
      service: {
        id: 1,
        libelle: this.getUserServiceFromRoles(userInfo.roles || [])
      }
    };
  }

  private getUserServiceFromRoles(roles: string[]): string {
    if (roles.some(role => role.toUpperCase().includes('ADMIN'))) {
      return 'ADMINISTRATION';
    }
    if (roles.some(role => role.toUpperCase().includes('QUALITE'))) {
      return 'QUALITE';
    }
    return 'SERVICE_GENERAL';
  }

  isLoggedIn(): boolean {
    return this.authGuard.isUserLoggedIn();
  }

  getUserRoles(): string[] {
    return this.authGuard.getUserRoles();
  }

  hasRole(role: string): boolean {
    return this.authGuard.hasRole(role);
  }

  async logout(): Promise<void> {
    await this.authGuard.logout();
  }
}
