// src/app/Services/utilisateur.service.ts

import { Injectable } from '@angular/core';
import { Observable } from "rxjs";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Iuser } from "./Interfaces/iuser";
import { environment } from "../../environments/environment";

const AUTH_API = 'user';
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class UtilisateurService {

  constructor(private http: HttpClient) {}

  /** Liste tous les utilisateurs */
  getAllUsers(): Observable<Iuser[]> {
    return this.http.get<Iuser[]>(
      `${environment.apiUrl}${AUTH_API}/Liste`
    );
  }

  /** Récupère un utilisateur par son id */
  getUserById(id: number): Observable<Iuser> {
    return this.http.get<Iuser>(
      `${environment.apiUrl}${AUTH_API}/userById/${id}`
    );
  }

  /** Création d’un nouvel utilisateur */
  register(utilisateur: Iuser): Observable<Iuser> {
    return this.http.post<Iuser>(
      `${environment.apiUrl}${AUTH_API}/addUser`,
      utilisateur,
      httpOptions
    );
  }

  /** Ajoute un ou plusieurs rôles à un utilisateur (création) */
  addRoles(id: number, roleName: string): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}${AUTH_API}/addRoles/${id}`,
      roleName,
      httpOptions
    );
  }

  /** Ajoute un rôle (par son ID) à un utilisateur (update) */
/*  addRolesUserUpdated(id: number, roleId: number): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}${AUTH_API}/addRolesUpdated/${id}`,
      roleId,
      httpOptions
    );
  }*/
  addRolesUserUpdated(id: number, roleId: number): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}${AUTH_API}/addRolesUpdated/${id}/${roleId}`,
      null,
      httpOptions
    );
  }
  /** Supprime **tous** les rôles associés à un utilisateur */
  deleteAllRoles(id: number): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}${AUTH_API}/deleteRolesUpdated/${id}`,
      null,
      httpOptions
    );
  }

  /** Ajoute des affaires à un utilisateur */
  addAffairesToUser(id: number, affaire: string): Observable<void> {
    return this.http.post<void>(
      `${environment.apiUrl}${AUTH_API}/addAffaires/${id}`,
      affaire,
      httpOptions
    );
  }

  /** Récupère les affaires d’un utilisateur */
  getAffairesByUser(id: number): Observable<string[]> {
    return this.http.get<string[]>(
      `${environment.apiUrl}${AUTH_API}/affairesUserbyId/${id}`,
      httpOptions
    );
  }

  /** Supprime l’utilisateur */
  deleteUser(id: number): Observable<void> {
    return this.http.delete<void>(
      `${environment.apiUrl}${AUTH_API}/Supprimer/${id}`
    );
  }

  /** Récupère les utilisateurs par rôle */
  getUsersByRoleName(roleName: string): Observable<Iuser[]> {
    return this.http.get<Iuser[]>(
      `${environment.apiUrl}${AUTH_API}/userByRole/${roleName}`
    );
  }

  /** Change la session (statut) de l’utilisateur */
  updateSessionUser(id: number): Observable<void> {
    return this.http.get<void>(
      `${environment.apiUrl}${AUTH_API}/sessionUser/${id}`
    );
  }

  /** Mise à jour d’un utilisateur existant */
  updateUser(user: Iuser, id: number): Observable<Iuser> {
    return this.http.put<Iuser>(
      `${environment.apiUrl}${AUTH_API}/updateUser/${id}`,
      user,
      httpOptions
    );
  }

  /** Vérifie si un nom+prénom existe déjà (création) */
  existsNomPrenom(nom: string, prenom: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/exists`,
      {
        params: new HttpParams()
          .set('nom', nom)
          .set('prenom', prenom)
      }
    );
  }

  /** Vérifie si un nom+prénom existe déjà (update) */
  existsNomPrenomForUpdate(nom: string, prenom: string, id: number): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/exists`,
      {
        params: new HttpParams()
          .set('nom', nom)
          .set('prenom', prenom)
          .set('excludeId', id.toString())
      }
    );
  }

  /** Vérifie si un username existe déjà (création) */
  existeByUsername(username: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/existeByUsername/${username}`
    );
  }

  /** Vérifie si un username existe déjà (update) */
  existsUsernameForUpdate(username: string, id: number): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/exists-username`,
      {
        params: new HttpParams()
          .set('username', username)
          .set('excludeId', id.toString())
      }
    );
  }

  /** Vérifie si un email existe déjà (création) */
  existeByEmail(email: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/existeByEmail/${email}`
    );
  }

  /** Vérifie si un email existe déjà (update) */
  existsEmailForUpdate(email: string, id: number): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/exists-email`,
      {
        params: new HttpParams()
          .set('email', email)
          .set('excludeId', id.toString())
      }
    );
  }

  /** Change le mot de passe de l’utilisateur */
  changePassword(id: number, newPassword: string): Observable<string> {
    return this.http.put<string>(
      `${environment.apiUrl}${AUTH_API}/changePassword/${id}`,
      newPassword,
      httpOptions
    );
  }

  /** Vérifie si le mot de passe est valide */
  passwordIsValid(id: number, password: string): Observable<boolean> {
    return this.http.post<boolean>(
      `${environment.apiUrl}${AUTH_API}/verificationPassword/${id}`,
      password,
      httpOptions
    );
  }

  /** Réinitialise le mot de passe via un token */
  resetPassword(resetToken: string, password: string): Observable<string> {
    return this.http.get<string>(
      `${environment.apiUrl}${AUTH_API}/resetPwd/${resetToken}/${password}`
    );
  }

  /** Envoie le lien de réinitialisation par email */
  forgetPassword(email: string): Observable<string> {
    return this.http.get<string>(
      `${environment.apiUrl}${AUTH_API}/forgetPassword/${email}`
    );
  }
  IsUserActif(username: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/isSessionActif/${username}`
    );
  }
  /** Vérifie si un matricule existe déjà (création) */
  existsMatricule(matricule: string): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/exists-matricule/${matricule}`
    );
  }

  /** Vérifie si un matricule existe déjà (update) */
  existsMatriculeForUpdate(matricule: string, id: number): Observable<boolean> {
    return this.http.get<boolean>(
      `${environment.apiUrl}${AUTH_API}/exists-matricule-for-update`,
      {
        params: new HttpParams()
          .set('matricule', matricule)
          .set('id', id.toString())
      }
    );
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(`${environment.apiUrl}${AUTH_API}/current`, httpOptions);
  }
  affecteUserToUser(idUser:number,idService:number){
    return this.http.post(`${environment.apiUrl}${AUTH_API}/affectService/${idUser}/${idService}`,httpOptions);
  }
}
