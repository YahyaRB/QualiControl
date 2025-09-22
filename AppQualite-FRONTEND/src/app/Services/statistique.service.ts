import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {Iservice} from "./Interfaces/iservice";
import {environment} from "../../environments/environment";
import {IServiceMoyenneMois} from "./Interfaces/iservice-moyenne-mois";
import {IMoyenneAnnuelle} from "./Interfaces/imoyenne-annuelle";

const AUTH_API = 'stat';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};
@Injectable({
  providedIn: 'root'
})
export class StatistiqueService {

  constructor(private http: HttpClient) {}
  getMoyennesMensuellesParService(): Observable<IServiceMoyenneMois[]> {

    return this.http.get<IServiceMoyenneMois[]>(environment.apiUrl + AUTH_API + '/moyennes-par-mois');
  }
  getMoyennesAnnuelles(): Observable<IMoyenneAnnuelle[]> {
    return this.http.get<IMoyenneAnnuelle[]>(environment.apiUrl + AUTH_API + '/moyennes-annuelles');
  }
    getMoyenneGlobale(): Observable<number> {
        return this.http.get<number>(environment.apiUrl + AUTH_API + '/moyenne-globale');
    }
  getCountAll(currentYear: number): Observable<number[]> {
    const params = new HttpParams().set('currentYear', currentYear.toString());
    return this.http.get<number[]>(environment.apiUrl + AUTH_API + '/countAll', { params });
  }
}
