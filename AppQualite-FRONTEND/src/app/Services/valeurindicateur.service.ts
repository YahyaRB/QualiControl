import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {Observable} from "rxjs";
import {Iindicateur} from "./Interfaces/iindicateur";
import {environment} from "../../environments/environment";
import {Ivaleurindicateur} from "./Interfaces/ivaleurindicateur";
const AUTH_API = 'valeursIndicateur';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};
@Injectable({
  providedIn: 'root'
})
export class ValeurindicateurService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Ivaleurindicateur[]> {
    return this.http.get<Ivaleurindicateur[]>(environment.apiUrl + AUTH_API + '/getAll');
  }
  getById(id:number):Observable<Ivaleurindicateur>{
    return this.http.get<Ivaleurindicateur>(environment.apiUrl + AUTH_API + '/searchById/'+id);
  }

  update(valIndicateur:Ivaleurindicateur,id:number):Observable<Ivaleurindicateur>{
    return this.http.put<Ivaleurindicateur>(environment.apiUrl + AUTH_API +"/update/"+id,valIndicateur,httpOptions)
  }
  add(valIndicateur:Ivaleurindicateur):Observable<Ivaleurindicateur>{
    return this.http.post<Ivaleurindicateur>(environment.apiUrl + AUTH_API +"/add",valIndicateur,httpOptions)
  }

  delete(id:number){
    return this.http.delete(environment.apiUrl + AUTH_API +"/delete/"+id)
  }



  existsByAnneeAndIndicateur(annee: number, indicateurId: number): Observable<boolean> {
    return this.http.get<boolean>(
      environment.apiUrl + AUTH_API +"/existsByAnneeAndIndicateur?annee="+annee+"&indicateurId="+indicateurId
    );
  }

  getMoyenneParIndicateurEtAnnee(idIndicateur: number, annee: number): Observable<number> {
    return this.http.get<number>(environment.apiUrl + AUTH_API +"/moyenne/"+idIndicateur+"/"+annee);
  }
  getByAnneeAndIndicateurIds(annee: number, ids: number[]) {
    return this.http.post<Ivaleurindicateur[]>(environment.apiUrl + AUTH_API +'/by-annee-indicateurs', { annee, ids });
  }
  getAnneesExistantes(indicateurId: number): Observable<number[]> {
    return this.http.get<number[]>(environment.apiUrl + AUTH_API +"api/valeurindicateur/annees-existantes", {
      params: { indicateurId }
    });
  }

}
