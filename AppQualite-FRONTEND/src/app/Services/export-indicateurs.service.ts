import { Injectable } from '@angular/core';
import { Workbook, ImagePosition, Borders } from 'exceljs';
import * as FileSaver from 'file-saver';
import { Iindicateur } from "./Interfaces/iindicateur";
import { Ivaleurindicateur } from "./Interfaces/ivaleurindicateur";
import { Idetailindicateur } from "./Interfaces/idetailindicateur";
import * as logoFile from "../../logobase64.js";
import { logoBase64 } from "../../logobase64.js";

@Injectable({ providedIn: 'root' })
export class ExportIndicateursService {

  private getMoisColonnes(annee: number): string[] {
    const mois = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
    return mois.map((m) => `${m}-${String(annee).slice(2)}`);
  }

  private getMoyenneValeurs(valeurs: (number | string)[]): string {
    const nums = valeurs.map(v => typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'))).filter(n => !isNaN(n));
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
        right: { style: 'thin' }
      };
    });
  }

  async exportSingleServiceExcel(
    serviceNom: string,
    annee: number,
    indicateurs: Iindicateur[],
    valeurs: Ivaleurindicateur[],
    details: Idetailindicateur[],
       workbook?: Workbook,
  ) {
    // const workbook = new Workbook();
     workbook = workbook ?? new Workbook();


    const sheet = workbook.addWorksheet('Tableau de bord');
    const moisCols = this.getMoisColonnes(annee);

    const imageId = workbook.addImage({
      base64: logoBase64.replace(/^data:image\/png;base64,/, ''),
      extension: 'png'
    });

    sheet.mergeCells('A1:D6');
    sheet.addImage(imageId, {
      tl: { col: 0, row: 0 },
      ext: { width: 350, height: 80 },
    } as ImagePosition);

    sheet.mergeCells('E2:P2');
    sheet.getCell('E2').value = 'Formulaire';
    sheet.getCell('E2').alignment = { horizontal: 'center' };

    sheet.mergeCells('E4:P4');
    sheet.getCell('E4').value = 'TABLEAU DE BORD DES PROCESSUS';
    sheet.getCell('E4').alignment = { horizontal: 'center' };
    sheet.getCell('E4').font = { bold: true };
    sheet.getCell('E4').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };

    sheet.getCell('Q2').value = 'Code : FL-MAG-01';
    sheet.getCell('Q3').value = 'Version : 01';
    sheet.getCell('Q4').value = `Date : ${new Date().toLocaleDateString('fr-FR')}`;
    sheet.getCell('Q5').value = 'Page : 1/1';

    const resultHeader = sheet.addRow(['', '', '', '', '', '', '', '', `RESULTATS ${annee}`, '', '', '', '', '', '', '', '', '']);
    sheet.mergeCells(resultHeader.number, 9, resultHeader.number, 20);
    resultHeader.font = { bold: true };
    resultHeader.alignment = { horizontal: 'center' };
    resultHeader.eachCell(cell => cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } });

    const headers = [
      'AXES D\'OBJECTIF QUALITÉ',
      'INDICATEUR',
      'FORMULE DE CALCUL',
      'PERIODICITE DE CALCUL',
      'RESPONSABLE DE CALCUL',
      'Valeur Cible de surveillance',
      'OBJECTIF ' + annee,
    ];

    let moisHeaders: string[] = [];
    let titreFusion = '';
    let periodicite = indicateurs[0]?.periodicite.toLowerCase();

    if (periodicite === 'trimestriel') {
      titreFusion = 'Trimestriel';
      moisHeaders = ['T1', 'T2', 'T3', 'T4'];
    } else if (periodicite === 'Annuelle') {
      titreFusion = 'Annuelle';
      moisHeaders = ['Année'];
    } else {
      moisHeaders = this.getMoisColonnes(annee);
    }


    const allHeaders = [...headers, ...moisHeaders, 'MOYENNE', 'EVOLUTION & TENDANCES', 'INTERPRETATIONS & RECOMMANDATIONS'];
    const headerRow = sheet.addRow(['', ...allHeaders]);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: 'center', vertical: 'middle' };
    headerRow.eachCell(cell => cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } });
    this.setBorders(headerRow);

    const baseCol = 8;
    if (titreFusion === 'Trimestriel') {
      for (let i = 0; i < 4; i++) {
        const start = baseCol + i * 3;
        const end = start + 2;
        sheet.mergeCells(6, start, 6, end);
        sheet.getCell(6, start).value = `T${i + 1}`;
        sheet.getCell(6, start).alignment = { horizontal: 'center', vertical: 'middle' };
      }
    } else if (titreFusion === 'Annuelle') {
      sheet.mergeCells(6, baseCol, 6, baseCol + 11);
      sheet.getCell(6, baseCol).value = 'Annuel';
      sheet.getCell(6, baseCol).alignment = { horizontal: 'center', vertical: 'middle' };
    } else {
      for (let i = 0; i < moisHeaders.length; i++) {
        const cell = headerRow.getCell(baseCol + i + 1);
        cell.alignment = { textRotation: 90, horizontal: 'center', vertical: 'middle' };
      }
    }
    const startDataRow = sheet.lastRow?.number ?? 7;



    //Debut de nouvelle Boucle
    for (const indic of indicateurs) {
      console.log("Indicateur from export indicateur service ====>", indic)
      const val = valeurs.find(v => v.indicateur.id === indic.id);
      const detailParMois = moisCols.map((_, i) => {
        const moisIndex = i + 1;
        const d = details.find(d => d.indicateur.id === indic.id && d.annee === annee
           && d.mois === moisIndex
          );
             console.log("Le details =======>", d)
        return d?.valeur ?? '';
      });


      const isPourcentage = (indic.type_calcul || '').toLowerCase() === 'pourcentage';
      const periodicite = (indic.periodicite || '').toLowerCase();

      let valeursFusionnees: (number | string)[] = [];

      if (periodicite === 'trimestriel') {

        valeursFusionnees = [...detailParMois];

      }if (periodicite === 'semestriel') {

        valeursFusionnees = [...detailParMois];

      }else if (periodicite === 'annuelle') {
        const moyenne = this.getMoyenneValeurs(detailParMois);

        valeursFusionnees = [moyenne];
      } else {
        valeursFusionnees = detailParMois.map(v => isPourcentage && v !== '' ? v + ' %' : v);
      }

      const moyenne = this.getMoyenneValeurs(detailParMois);

      // IMPORTANT : ici on ajoute des cellules vides pour les mois
      const row = sheet.addRow([
        '',
        indic.axe,
        indic.libelle,
        indic.formule_calcul,
        indic.periodicite,
        indic.responsable_calcul,

        isPourcentage ? (indic?.valeurCible ?? '')  : indic?.valeurCible ?? '',
        isPourcentage ? (indic?.objectif ?? '')  : indic?.objectif ?? '',
        '', '', '', '', '', '', '', '', '', '', '', '',  // colonnes des mois (9 à 20)
        isPourcentage ? moyenne + ' %' : moyenne,
        '',
        ''
      ]);

      this.setBorders(row);
      const currentRow = sheet.lastRow?.number ?? 0;

      if (periodicite === 'annuelle') {
        // Fusionner de la colonne 9 à 20
        sheet.mergeCells(currentRow, 9, currentRow, 20);

        // Nettoyer toutes les cellules fusionnées pour éviter les conflits
        for (let col = 9; col <= 20; col++) {
          const cell = sheet.getCell(currentRow, col);
          cell.value = null;
        }

        // Injecter la valeur dans la première cellule fusionnée
        const cell = sheet.getCell(currentRow, 9);
        let valeur = valeursFusionnees[0]; // devrait être "89 %"
        console.log("Valeur à afficher dans cellule annuelle :", valeur);
        if (isPourcentage && valeur && !String(valeur).includes('%')) {
          valeur += ' %';
        }
        cell.value = valeur;
        cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        cell.font = { bold: false };
      } else if (periodicite === 'trimestriel') {

        for (let i = 0; i < 4; i++) {
          const startCol = 9 + i * 3;
          const endCol = startCol + 2;

          // Fusionner les 3 cellules du trimestre
          sheet.mergeCells(currentRow, startCol, currentRow, endCol);

          // Vider toutes les cellules fusionnées pour éviter conflit d'affichage
          for (let col = startCol; col <= endCol; col++) {
            sheet.getCell(currentRow, col).value = null;
          }

          // Écrire la valeur seulement dans la 1ère cellule fusionnée
          const cell = sheet.getCell(currentRow, startCol);
          let valeur = valeursFusionnees[i] ?? '';
          console.log("Valeur à afficher dans cellule trimestrielle :", valeur);
          if (isPourcentage && valeur && !String(valeur).includes('%')) {
            valeur += ' %';
          }
          cell.value = valeur;

          // Centrer et mettre en gras
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          cell.font = { bold: false };
        }
      }else if (periodicite === 'semestriel') {

              for (let i = 0; i < 2; i++) {
                const startCol = 9 + i * 6;
                const endCol = startCol + 5;

                // Fusionner les 6 cellules du semestre
                sheet.mergeCells(currentRow, startCol, currentRow, endCol);

                // Vider toutes les cellules fusionnées pour éviter conflit d'affichage
                for (let col = startCol; col <= endCol; col++) {
                  sheet.getCell(currentRow, col).value = null;
                }

                // Écrire la valeur seulement dans la 1ère cellule fusionnée
                const cell = sheet.getCell(currentRow, startCol);
                let valeur = valeursFusionnees[i] ?? '';
                console.log("Valeur à afficher dans cellule semestrielle :", valeur);
                if (isPourcentage && valeur && !String(valeur).includes('%')) {
                  valeur += ' %';
                }
                cell.value = valeur;

                // Centrer et mettre en gras
                cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
                cell.font = { bold: false };
      }
      } else {
        // mensuel : on insère les valeurs directement dans les colonnes 9 à 20
        for (let i = 0; i < valeursFusionnees.length; i++) {
          const col = 9 + i;
          sheet.getCell(currentRow, col).value = valeursFusionnees[i];
          sheet.getCell(currentRow, col).alignment = { horizontal: 'center', vertical: 'middle' };
        }
      }
    }


    //Fin de Boucle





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

    const lastRow = sheet.lastRow?.number ?? 50;
    sheet.mergeCells(`A${lastRow + 2}:Q${lastRow + 2}`);
    sheet.getCell(`A${lastRow + 2}`).value = "Toute communication de ce document est strictement interdite sans l'autorisation de la direction RICHE BOIS";
    sheet.getCell(`A${lastRow + 2}`).alignment = { horizontal: 'center' };

    sheet.mergeCells(`A${lastRow + 3}:Q${lastRow + 3}`);
    sheet.getCell(`A${lastRow + 3}`).value = "veiller à la vérification de l'édition de ce document avant sans utilisation";
    sheet.getCell(`A${lastRow + 3}`).alignment = { horizontal: 'center' };

    const buffer = await workbook.xlsx.writeBuffer();
    FileSaver.saveAs(new Blob([buffer]), `Indicateurs_${serviceNom}_${annee}.xlsx`);
  }
}
