import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GlobalService {

  // État de connexion global
  public isLogged: boolean = false;

  constructor() { }

  // Méthodes utilitaires si besoin
  setLoggedStatus(status: boolean): void {
    this.isLogged = status;
  }

  getLoggedStatus(): boolean {
    return this.isLogged;
  }
}
