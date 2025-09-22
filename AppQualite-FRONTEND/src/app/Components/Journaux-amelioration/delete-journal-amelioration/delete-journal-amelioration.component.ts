import { Component, Input } from '@angular/core';
import { IImprovementJournal } from 'src/app/Services/Interfaces/iimprovementjournal';
import { JournalAmeliorationService } from 'src/app/Services/journal-amelioration.service';
import { Output, EventEmitter } from '@angular/core';
import { NotificationService } from 'src/app/Services/notification.service';
import { ViewChild } from '@angular/core';
@Component({
  selector: 'app-delete-journal-amelioration',
  templateUrl: './delete-journal-amelioration.component.html',
  styleUrls: ['./delete-journal-amelioration.component.css']
})
export class DeleteJournalAmeliorationComponent {
  @ViewChild('closebutton') closebutton;
   @Output() deleteEffectue = new EventEmitter<void>();
  @Input()
  journalSelected:IImprovementJournal = null;
  constructor(private journalService: JournalAmeliorationService,
private notifyService : NotificationService

  ) {}
  onDelete(): void {
    if (!this.journalSelected) {
      this.notifyService.showError('Aucun journal sélectionné.', 'Erreur');
      return;
    }

    this.journalService.delete(this.journalSelected.id).subscribe({
      next: () => {
        this.notifyService.showSuccess("Journal d'amélioration supprimé", 'Suppression');
            this.closebutton.nativeElement.click();
        this.deleteEffectue.emit();
      },
      error: err => {
        if (err.status === 409) {
          this.notifyService.showError(
            'Suppression refusée en base (conflit de FK).',
            'Erreur'
          );
        } else {
          this.notifyService.showError(
            'Une erreur est survenue lors de la suppression.',
            'Erreur'
          );
        }
      }
    });
  }

}
