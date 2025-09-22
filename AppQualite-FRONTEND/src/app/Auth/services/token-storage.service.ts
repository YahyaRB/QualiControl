import { Injectable } from '@angular/core';
import { AuthGuard } from '../guard/auth.guard';

@Injectable({
  providedIn: 'root'
})
export class TokenStorageService {
  constructor(private authGuard: AuthGuard) {}

  isLoggedIn(): boolean {
    return this.authGuard.isUserLoggedIn();
  }

  getUser(): any {
    if (!this.authGuard.isUserLoggedIn()) {
      return null;
    }
    const userInfo = this.authGuard.getUserInfo();
    return {
      id: 1,
      username: userInfo.username,
      email: userInfo.email,
      nom: userInfo.lastName || '',
      prenom: userInfo.firstName || '',
      roles: userInfo.roles || []
    };
  }

  getRoles(): string[] {
    return this.authGuard.getUserRoles();
  }

  hasRole(role: string): boolean {
    return this.authGuard.hasRole(role);
  }

  async signOut(): Promise<void> {
    await this.authGuard.logout();
  }
}
