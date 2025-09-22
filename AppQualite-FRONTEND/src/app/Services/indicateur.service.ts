import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../environments/environment";
import {Iindicateur} from "./Interfaces/iindicateur";

const AUTH_API = 'indicateur';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};
@Injectable({
  providedIn: 'root'
})
export class IndicateurService {

  constructor(private http: HttpClient) {}

  getAll(): Observable<Iindicateur[]> {
    return this.http.get<Iindicateur[]>(environment.apiUrl + AUTH_API + '/getAll');
  }
  getById(id:number):Observable<Iindicateur>{
    return this.http.get<Iindicateur>(environment.apiUrl + AUTH_API + '/searchById/'+id);
  }

  update(indicateur:Iindicateur,id:number):Observable<Iindicateur>{
    return this.http.put<Iindicateur>(environment.apiUrl + AUTH_API +"/update/"+id,indicateur,httpOptions)
  }
  add(indicateur:Iindicateur):Observable<Iindicateur>{
    return this.http.post<Iindicateur>(environment.apiUrl + AUTH_API +"/add",indicateur,httpOptions)
  }

  delete(id:number){
    return this.http.delete(environment.apiUrl + AUTH_API +"/delete/"+id)
  }

  existeBylibelle(libelle:string):Observable<boolean>{
    return this.http.get<boolean>(environment.apiUrl + AUTH_API+"/existeByLibelle/"+libelle);
  }
  existsLibelleForService(libelle: string, serviceId: number, excludeId: number) {
    return this.http.get<boolean>(environment.apiUrl + AUTH_API + "/exists-update", {
        params: {
          libelle,
          serviceId,
          excludeId
        }
      }
    );
  }
  existsLibelleForServiceOnCreate(libelle: string, serviceId: number) {
    return this.http.get<boolean>(environment.apiUrl + AUTH_API + "/exists-create", {
        params: {
          libelle,
          serviceId
        }
      }
    );
  }
  getByServiceId(id:number):Observable<Iindicateur[]>{
    return this.http.get<Iindicateur[]>(environment.apiUrl + AUTH_API + '/findByService/'+id);
  }
  hasIndicateurs(id: number): Observable<boolean> {
    return this.http.get<boolean>(environment.apiUrl + AUTH_API + '/has-indicateurs/'+id);
  }
  getByAnnee(annee: number): Observable<Iindicateur[]> {
    return this.http.get<Iindicateur[]>(environment.apiUrl + AUTH_API + '/by-annee/' + annee);
  }
}
