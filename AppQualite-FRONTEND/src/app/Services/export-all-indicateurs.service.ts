import { Injectable } from '@angular/core';
import { Workbook, ImagePosition } from 'exceljs';
import * as FileSaver from 'file-saver';
import { IndicateurService } from './indicateur.service';
import { ValeurindicateurService } from './valeurindicateur.service';
import { DetailindicateurService } from './detailindicateur.service';
import { ExportIndicateursService } from './export-indicateurs.service';
import { Iindicateur } from './Interfaces/iindicateur';
import { Ivaleurindicateur } from './Interfaces/ivaleurindicateur';
import { Idetailindicateur } from './Interfaces/idetailindicateur';
import { logoBase64 } from '../../logobase64.js';

@Injectable({
  providedIn: 'root'
})
export class ExportAllIndicateursService {
  private getMoisColonnes(annee: number): string[] {
    const mois = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
    return mois.map((m) => `${m}-${String(annee).slice(2)}`);
  }

  private getMoyenneValeurs(valeurs: (number | string)[]): string {
    const nums = valeurs
      .map((v) => (typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'))))
      .filter((n) => !isNaN(n));
    if (nums.length === 0) return '';
    const somme = nums.reduce((acc, val) => acc + val, 0);
    return (somme / nums.length).toFixed(2).replace('.', ',');
  }

  private setBorders(cellRange: any) {
    cellRange.eachCell({ includeEmpty: true }, (cell: any) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
  }

  async exportAllToExcel(
    groupedIndicateurs: Record<string, Iindicateur[]>,
    valeurs: Ivaleurindicateur[],
    details: Idetailindicateur[],
    annee: number
  ) {
    const workbook = new Workbook();
    const sheet = workbook.addWorksheet('Tableau de bord');
    const moisCols = this.getMoisColonnes(annee);

    const imageId = workbook.addImage({
      base64: logoBase64.replace(/^data:image\/png;base64,/, ''),
      extension: 'png',
    });

// Ajouter le logo UNE SEULE FOIS tout en haut
    sheet.mergeCells(`A1:C5`);
    sheet.addImage(imageId, {
      tl: { col: 0, row: 0 },
      ext: { width: 350, height: 80 },
    } as ImagePosition);
    let currentRow = 8; // On commence à la ligne 8 pour éviter l’image
    sheet.mergeCells(`E${currentRow + 1}:P${currentRow + 1}`);
    sheet.getCell(`E${currentRow + 1}`).value = 'Formulaire';
    sheet.getCell(`E${currentRow + 1}`).alignment = { horizontal: 'center' };

    sheet.mergeCells(`E${currentRow + 3}:P${currentRow + 3}`);
    sheet.getCell(`E${currentRow + 3}`).value = 'TABLEAU DE BORD DES PROCESSUS';
    sheet.getCell(`E${currentRow + 3}`).alignment = { horizontal: 'center' };
    sheet.getCell(`E${currentRow + 3}`).font = { bold: true };
    sheet.getCell(`E${currentRow + 3}`).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFD9D9D9' },
    };

    sheet.getCell(`Q${currentRow + 1}`).value = 'Code : FL-MAG-01';
    sheet.getCell(`Q${currentRow + 2}`).value = 'Version : 01';
    sheet.getCell(`Q${currentRow + 3}`).value = `Date : ${new Date().toLocaleDateString('fr-FR')}`;
    sheet.getCell(`Q${currentRow + 4}`).value = 'Page : 1/1';


    for (const [serviceNom, indicateurs] of Object.entries(groupedIndicateurs)) {
      const resultHeader = sheet.addRow(['', '', '', '', '', '', '', '', `RESULTATS ${annee}`, '', '', '', '', '', '', '', '', '']);
      sheet.mergeCells(resultHeader.number, 9, resultHeader.number, 20);
      resultHeader.font = { bold: true };
      resultHeader.alignment = { horizontal: 'center' };
      resultHeader.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };
      });

      const headers = [
        'AXES D\'OBJECTIF QUALITÉ',
        'INDICATEUR',
        'FORMULE DE CALCUL',
        'PERIODICITE DE CALCUL',
        'RESPONSABLE DE CALCUL',
        'Valeur Cible de surveillance',
        'OBJECTIF ' + annee,
      ];


      const moisHeaders = this.getMoisColonnes(annee);

      const allHeaders = [...headers, ...moisHeaders, 'MOYENNE', 'EVOLUTION & TENDANCES', 'INTERPRETATIONS & RECOMMANDATIONS'];
      const headerRow = sheet.addRow(['', ...allHeaders]);
      headerRow.font = { bold: true };
      headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
      headerRow.eachCell((cell) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };
      });
      this.setBorders(headerRow);

      const baseCol = 9;
      const currentHeaderRow = sheet.lastRow!.number;



      const startDataRow = sheet.lastRow?.number ?? 7;

      for (const indic of indicateurs) {
        const val = valeurs.find((v) => v.indicateur.id === indic.id);
        const detailParMois = moisCols.map((_, i) => {
          const moisIndex = i + 1;
          const d = details.find((d) => d.indicateur.id === indic.id && d.annee === annee
           && d.mois === moisIndex
          );
          return d?.valeur ?? '';
        });

        const isPourcentage = (indic.type_calcul || '').toLowerCase() === 'pourcentage';
        const periodicite = (indic.periodicite || '').toLowerCase();

        let valeursFusionnees: (number | string)[] = [];

        if (periodicite === 'trimestriel') {

             valeursFusionnees = [...detailParMois];
        }if (periodicite === 'semestriel') {

             valeursFusionnees = [...detailParMois];
        } else if (periodicite === 'annuelle') {
          let moyenne = this.getMoyenneValeurs(detailParMois);
          if (isPourcentage && moyenne && !String(moyenne).includes('%')) {
            moyenne += ' %';
          }
          valeursFusionnees = [moyenne];
        } else {
          valeursFusionnees = detailParMois.map((v) => (isPourcentage && v !== '' ? v + ' %' : v));
        }

        const moyenne = this.getMoyenneValeurs(detailParMois);

        const row = sheet.addRow([
          '',
          indic.axe,
          indic.libelle,
          indic.formule_calcul,
          indic.periodicite,
          indic.responsable_calcul,

           isPourcentage ? (indic?.valeurCible ?? '')  : indic?.valeurCible ?? '',
          isPourcentage ? (indic?.objectif ?? '')  : indic?.objectif ?? '',
          '', '', '', '', '', '', '', '', '', '', '', '',
          isPourcentage ? moyenne + ' %' : moyenne,
          '',
          ''
        ]);
        this.setBorders(row);

        const currentRow = sheet.lastRow?.number ?? 0;

        // Appliquer la logique de fusion dans les colonnes des mois
        if (periodicite === 'annuelle') {
          sheet.mergeCells(currentRow, 9, currentRow, 20);
          for (let col = 9; col <= 20; col++) {
            sheet.getCell(currentRow, col).value = null;
          }
          sheet.getCell(currentRow, 9).value = valeursFusionnees[0];
          sheet.getCell(currentRow, 9).alignment = { horizontal: 'center', vertical: 'middle' };
        } else if (periodicite === 'trimestriel') {
          for (let i = 0; i < 4; i++) {
            const startCol = 9 + i * 3;
            const endCol = startCol + 2;
            sheet.mergeCells(currentRow, startCol, currentRow, endCol);
            for (let col = startCol; col <= endCol; col++) {
              sheet.getCell(currentRow, col).value = null;
            }
            sheet.getCell(currentRow, startCol).value = valeursFusionnees[i];
            sheet.getCell(currentRow, startCol).alignment = { horizontal: 'center', vertical: 'middle' };
          }
        }else if (periodicite === 'semestriel') {
          for (let i = 0; i < 2; i++) {
            const startCol = 9 + i * 6;
            const endCol = startCol + 5;
            sheet.mergeCells(currentRow, startCol, currentRow, endCol);
            for (let col = startCol; col <= endCol; col++) {
              sheet.getCell(currentRow, col).value = null;
            }
            sheet.getCell(currentRow, startCol).value = valeursFusionnees[i];
            sheet.getCell(currentRow, startCol).alignment = { horizontal: 'center', vertical: 'middle' };
          }
        } else {
          for (let i = 0; i < valeursFusionnees.length; i++) {
            const col = 9 + i;
            sheet.getCell(currentRow, col).value = valeursFusionnees[i];
            sheet.getCell(currentRow, col).alignment = { horizontal: 'center', vertical: 'middle' };
          }
        }
      }

      //Pour fusionner la colonne du service
      const rowCount = indicateurs.length;
      if (rowCount > 0) {
        const debut = startDataRow ;
        const fin = debut + rowCount;
        if (debut !== fin) {
          sheet.mergeCells(`A${debut}:A${fin}`);
        }
        const cell = sheet.getCell(`A${debut}`);
        cell.value = serviceNom;
        cell.alignment = { vertical: 'middle', horizontal: 'center', textRotation: 90 };
        cell.font = { bold: true };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };
      }
      sheet.columns.forEach(col => col.width = 18);

      // Ajouter des lignes vides entre blocs
      sheet.addRow([]);
      sheet.addRow([]);
      currentRow = sheet.lastRow!.number + 1;
    }


    const buffer = await workbook.xlsx.writeBuffer();
    FileSaver.saveAs(new Blob([buffer]), `Indicateurs_Tous_Services_${annee}.xlsx`);
  }
}
