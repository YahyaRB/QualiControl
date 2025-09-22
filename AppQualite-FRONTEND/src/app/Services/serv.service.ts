import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {Observable} from "rxjs";
import {Iservice} from "./Interfaces/iservice";
import {environment} from "../../environments/environment";

const AUTH_API = 'service';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};
export interface IServiceMoyenne {
  libelle: string;
  moyenne: number;
}
@Injectable({
  providedIn: 'root'
})
export class ServService {

  constructor(private http: HttpClient) {}

  getAll(): Observable<Iservice[]> {
    return this.http.get<Iservice[]>(environment.apiUrl + AUTH_API + '/getAll');
  }
  getserviceById(id:number):Observable<Iservice>{
    return this.http.get<Iservice>(environment.apiUrl + AUTH_API + '/searchById/'+id);
  }
  getservicesByUser(id:number):Observable<Iservice[]>{
    return this.http.get<Iservice[]>(environment.apiUrl + AUTH_API + '/serviceByUser/'+id);
  }
  updateservice(service:Iservice,id:number):Observable<Iservice>{
    return this.http.put<Iservice>(environment.apiUrl + AUTH_API +"/update/"+id,service,httpOptions)
  }
  addservice(service:Iservice):Observable<Iservice>{
    return this.http.post<Iservice>(environment.apiUrl + AUTH_API +"/add",service,httpOptions)
  }

  deleteservice(id:number){
    return this.http.delete(environment.apiUrl + AUTH_API +"/delete/"+id)
  }
  servicesByUserAndStatut(id:number,statut:string):Observable<Iservice[]>{
    return this.http.get<Iservice[]>(environment.apiUrl+AUTH_API+'/servicesByUserAndStatut/'+id+'/'+statut);
  }
  existeBylibelle(libelle:string):Observable<boolean>{
    return this.http.get<boolean>(environment.apiUrl + AUTH_API+"/existeByLibelle/"+libelle);
  }
  getServicesAvecMoyenne(): Observable<IServiceMoyenne[]> {
    return this.http.get<IServiceMoyenne[]>(environment.apiUrl + AUTH_API+"/moyennes");
  }
  getServicesAvecMoyenneAvecAnnee(annee: number): Observable<IServiceMoyenne[]> {
    return this.http.get<IServiceMoyenne[]>(environment.apiUrl + AUTH_API + "/moyennes/" + annee);
  }
}
