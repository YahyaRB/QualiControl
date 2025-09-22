import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { IImprovementJournal } from './Interfaces/iimprovementjournal';
import { Iservice } from './Interfaces/iservice';
const AUTH_API = 'journals';
const httpOptions = {
  headers: new HttpHeaders({ 'Accept': 'application/json' })
};
@Injectable({
  providedIn: 'root'
})
export class JournalAmeliorationService {

  constructor(private http: HttpClient) { }
  getAll(): Observable<IImprovementJournal[]> {
    return this.http.get<IImprovementJournal[]>(environment.apiUrl + AUTH_API + '/all');
  }
  getAllNonConformitySource(): Observable<string[]> {
    return this.http.get<string[]>(environment.apiUrl + AUTH_API + '/allNonConformitySource');
  }
  getAllActionTypes(): Observable<string[]> {
    return this.http.get<string[]>(environment.apiUrl + AUTH_API + '/allActionTypes');
  }
  getAllServices(): Observable<Iservice[]> {
    return this.http.get<Iservice[]>(environment.apiUrl + AUTH_API + '/allServices');
  }
  addJournalAmelioration(serviceName: string, journal: IImprovementJournal): Observable<IImprovementJournal> {
     const url = `${environment.apiUrl + AUTH_API}/add-journal/${serviceName}`;
    return this.http.post<IImprovementJournal>(url, journal, httpOptions);
  }
  delete(id: number): Observable<void> {
    const url = `${environment.apiUrl + AUTH_API}/delete-journal/${id}`;
    return this.http.delete<void>(url, httpOptions);
  }
  updateJournalAmelioration(id: number, journal: IImprovementJournal): Observable<IImprovementJournal> {
    const url = `${environment.apiUrl + AUTH_API}/update/${id}`;
    return this.http.put<IImprovementJournal>(url, journal, httpOptions);
  }
  getJournalByAnneAndService(annee: number, service: string): Observable<IImprovementJournal[]> {
    const url = `${environment.apiUrl + AUTH_API}/journals-byAnne-byService/${annee}/${service}`;
    return this.http.get<IImprovementJournal[]>(url, httpOptions);
  }
  getJournalsByYearBetween(anneeDebut: number, anneeFin: number): Observable<IImprovementJournal[]> {
    const url = `${environment.apiUrl + AUTH_API}/journals-between/${anneeDebut}/${anneeFin}`;
    return this.http.get<IImprovementJournal[]>(url, httpOptions);
  }
  getJournalsByDateBetween(startDate: Date, endDate: Date): Observable<IImprovementJournal[]> {
    const url = `${environment.apiUrl + AUTH_API}/journals-between-dates/${startDate}/${endDate}`;
    return this.http.get<IImprovementJournal[]>(url, httpOptions);
  }
}
