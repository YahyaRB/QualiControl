import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../environments/environment";
import {Idetailindicateur} from "./Interfaces/idetailindicateur";
const AUTH_API = 'detailIndicateur';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};
const httpOptions2 = {
  headers: new HttpHeaders({ 'Accept': 'application/json' })
};
@Injectable({
  providedIn: 'root'
})
export class DetailindicateurService {

  constructor(private http: HttpClient) {}
  getAll(): Observable<Idetailindicateur[]> {
    return this.http.get<Idetailindicateur[]>(environment.apiUrl + AUTH_API + '/getAll');
  }
  getById(id:number):Observable<Idetailindicateur>{
    return this.http.get<Idetailindicateur>(environment.apiUrl + AUTH_API + '/searchById/'+id);
  }

  update(service:Idetailindicateur,id:number):Observable<Idetailindicateur>{
    return this.http.put<Idetailindicateur>(environment.apiUrl + AUTH_API +"/update/"+id,service,httpOptions)
  }
  add(service:Idetailindicateur):Observable<Idetailindicateur>{
    return this.http.post<Idetailindicateur>(environment.apiUrl + AUTH_API +"/add",service,httpOptions)
  }
  //New method to add a detail
addDetail(detail: any): Observable<any> {
  return this.http.post(environment.apiUrl + AUTH_API + "/details", detail);
}

  delete(id:number){
    return this.http.delete(environment.apiUrl + AUTH_API +"/delete/"+id)
  }

  existsDetailForIndicateur(annee: number, mois: number, indicateurId: number): Observable<boolean> {
    return this.http.get<boolean>(environment.apiUrl + AUTH_API +"/exists-Ajout", {
      params: {
        annee: annee,
        mois: mois,
        indicateurId: indicateurId
      }
    });
  }
  //  existsDetailForIndicateur(annee: number, periode: string, indicateurId: number): Observable<boolean> {
  //   return this.http.get<boolean>(environment.apiUrl + AUTH_API +"/exists-Ajout", {
  //     params: {
  //       annee: annee,
  //       periode: periode,
  //       indicateurId: indicateurId
  //     }
  //   });
  // }
  existsDetailForIndicateurForUpdate(
    annee: number,
    mois: number,
    indicateurId: number,
    excludeId: number
  ): Observable<boolean> {
    let params = new HttpParams()
      .set('indicateurId', indicateurId)
      .set('annee', annee)
      .set('mois', mois)
      .set('excludeId', excludeId);
    return this.http.get<boolean>(environment.apiUrl + AUTH_API +"/exists-update", { params });
  }
  //   existsDetailForIndicateurForUpdate(
  //   annee: number,
  //   periode: string,
  //   indicateurId: number,
  //   excludeId: number
  // ): Observable<boolean> {
  //   let params = new HttpParams()
  //     .set('indicateurId', indicateurId)
  //     .set('annee', annee)
  //     .set('periode', periode)
  //     .set('excludeId', excludeId);
  //   return this.http.get<boolean>(environment.apiUrl + AUTH_API +"/exists-update", { params });
  // }

  hasDetails(id: number): Observable<boolean> {
    return this.http.get<boolean>(environment.apiUrl + AUTH_API +"/has-details/"+id);
  }
  getByAnneeAndIndicateurIds(annee: number, ids: number[]) {
    return this.http.post<Idetailindicateur[]>(environment.apiUrl + AUTH_API +'/by-annee-indicateurs', { annee, ids });
  }
  getParMois(annee: number, idIndicateur: number): Observable<Idetailindicateur[]> {
    return this.http.get<Idetailindicateur[]>(
      `${environment.apiUrl}${AUTH_API}/getDetailsParMois?annee=${annee}&idIndicateur=${idIndicateur}`,  httpOptions2
    );

  }
}
