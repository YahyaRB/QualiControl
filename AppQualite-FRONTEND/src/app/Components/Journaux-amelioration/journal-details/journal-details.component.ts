import { Component } from '@angular/core';
import { Input } from '@angular/core';
import { IImprovementJournal } from 'src/app/Services/Interfaces/iimprovementjournal';

@Component({
  selector: 'app-journal-details',
  templateUrl: './journal-details.component.html',
  styleUrls: ['./journal-details.component.css']
})
export class JournalDetailsComponent {
 @Input()
  journalSelected:IImprovementJournal = null;
journalFields = [
    { key: 'id', label: 'ID', icon: 'bi bi-hash' },
    { key: 'actionNumber', label: 'Numéro Action', icon: 'bi bi-list-ol' },
    { key: 'year', label: 'Année', icon: 'bi bi-calendar' },
    { key: 'serviceLibelle', label: 'Service', icon: 'bi bi-building' },
    { key: 'source', label: 'Source', icon: 'bi bi-box-arrow-in-right' },
    { key: 'detectionDate', label: 'Date de Détection', icon: 'bi bi-clock-history' },
    { key: 'description', label: 'Description', icon: 'bi bi-file-earmark-text' },
    { key: 'cause', label: 'Cause', icon: 'bi bi-exclamation-triangle' },
    { key: 'actions', label: 'Actions', icon: 'bi bi-gear' },
    // Ajouter d'autres champs si besoin
  ];


}
