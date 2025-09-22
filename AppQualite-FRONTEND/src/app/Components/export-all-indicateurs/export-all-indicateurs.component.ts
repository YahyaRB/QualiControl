import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ExportAllIndicateursService } from 'src/app/Services/export-all-indicateurs.service';
import { IndicateurService } from 'src/app/Services/indicateur.service';
import { ValeurindicateurService } from 'src/app/Services/valeurindicateur.service';
import { DetailindicateurService } from 'src/app/Services/detailindicateur.service';
import { Iindicateur } from 'src/app/Services/Interfaces/iindicateur';
import { Ivaleurindicateur } from 'src/app/Services/Interfaces/ivaleurindicateur';
import { Idetailindicateur } from 'src/app/Services/Interfaces/idetailindicateur';

@Component({
  selector: 'app-export-all-indicateurs',
  templateUrl: './export-all-indicateurs.component.html',
  styleUrls: ['./export-all-indicateurs.component.css']
})
export class ExportAllIndicateursComponent implements OnInit {

  myFormAdd: FormGroup;
  annees: number[] = [];

  @ViewChild('closebutton', { static: false }) closebutton: ElementRef;

  constructor(
    private fb: FormBuilder,
    private exportService: ExportAllIndicateursService,
    private indicateurService: IndicateurService,
    private valeurIndicateurService: ValeurindicateurService,
    private detailIndicateurService: DetailindicateurService
  ) {}

  ngOnInit(): void {
    this.myFormAdd = this.fb.group({
      annee: [null, Validators.required]
    });

    const currentYear = new Date().getFullYear();
    for (let y = currentYear; y >= 2000; y--) {
      this.annees.push(y);
    }
  }

  exportAll(): void {
    if (this.myFormAdd.invalid) return;

    const annee = this.myFormAdd.get('annee')?.value;

    // Étape 1 : Récupérer tous les indicateurs pour l'année
    this.indicateurService.getByAnnee(annee).subscribe({
      next: (indicateurs: Iindicateur[]) => {
        if (!indicateurs || indicateurs.length === 0) {
          alert("Aucun indicateur trouvé pour l'année sélectionnée.");
          return;
        }

        const grouped = this.groupIndicateursByService(indicateurs);
        const ids = indicateurs.map(i => i.id);

        // Étape 2 : Récupérer toutes les valeurs
        this.valeurIndicateurService.getByAnneeAndIndicateurIds(annee, ids).subscribe({
          next: (valeurs: Ivaleurindicateur[]) => {
            // Étape 3 : Récupérer tous les détails
            this.detailIndicateurService.getByAnneeAndIndicateurIds(annee, ids).subscribe({
              next: (details: Idetailindicateur[]) => {
                // Étape 4 : Appel au service d'export
                this.exportService.exportAllToExcel(grouped, valeurs, details, annee);
                this.myFormAdd.reset();
                this.closebutton.nativeElement.click();
              },
              error: (err) => {
                console.error('Erreur lors de la récupération des détails', err);
                alert("Erreur lors de la récupération des détails.");
              }
            });
          },
          error: (err) => {
            console.error('Erreur lors de la récupération des valeurs', err);
            alert("Erreur lors de la récupération des valeurs.");
          }
        });
      },
      error: (err) => {
        console.error('Erreur lors de la récupération des indicateurs', err);
        alert("Une erreur est survenue lors de l'export.");
      }
    });
  }

  private groupIndicateursByService(indicateurs: Iindicateur[]): Record<string, Iindicateur[]> {
    const grouped: Record<string, Iindicateur[]> = {};
    for (const indic of indicateurs) {
      const serviceNom = indic.service?.libelle ?? 'Service inconnu';
      if (!grouped[serviceNom]) {
        grouped[serviceNom] = [];
      }
      grouped[serviceNom].push(indic);
    }
    return grouped;
  }
}
