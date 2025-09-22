import { Injectable } from '@angular/core';
import { Workbook } from 'exceljs';
import * as FileSaver from 'file-saver';
import { logoBase64 } from "../../logobase64.js";
import { ImagePosition } from 'exceljs';
import { IImprovementJournal } from './Interfaces/iimprovementjournal.js';

@Injectable({
  providedIn: 'root'
})
export class ExportAllJornalsYearBetweenService {

  constructor() { }
  async exportJournalsExcel(
  data: IImprovementJournal[],
  fileName: string,
  date: string,
  headers: string[],
  allNonConformitiesSources: string[],
  workbook?: Workbook,
) {
  workbook = workbook ?? new Workbook();
  const sheet = workbook.addWorksheet("JOURNAL D'AMELIORATION");

  // === 📌 LOGO & META INFOS ===
  const imageId = workbook.addImage({
    base64: logoBase64.replace(/^data:image\/png;base64,/, ''),
    extension: 'png'
  });
  sheet.mergeCells('A1:F5');
  sheet.addImage(imageId, {
    tl: { col: 0, row: 0 },
    ext: { width: 450, height: 100 },
  } as ImagePosition);

  sheet.mergeCells('G1:K2');
  sheet.getCell('G1').value = 'Formulaire';
  sheet.getCell('G1').alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };

  sheet.mergeCells('G3:K5');
  const cellJournal = sheet.getCell('G3');
  cellJournal.value = "JOURNAL D'AMELIORATION - " + date.replace(/\//g, '-');
  cellJournal.alignment = { horizontal: 'center', vertical: 'middle' };
  cellJournal.font = { bold: true, size: 14 };
  cellJournal.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };


  // === 🎨 Source types en ligne 7 ===
  const colorMap: { [key: string]: string } = {};
  function generateColor(index: number): string {
    const pastelColors = [
      'FFB6D7A8', 'FF92D050', 'FF9DC3E6', 'FFFFFF99',
      'FFB4C6E7', 'FFB7DEE8', 'FFE2EFDA', 'FFFFD966', 'FFDDDDDD'
    ];
    return pastelColors[index % pastelColors.length];
  }

  allNonConformitiesSources.forEach((source, index) => {
    colorMap[source] = source === 'RSK' ? 'FFFF0000' : generateColor(index);
  });

  const sourceRow = sheet.getRow(7);
  allNonConformitiesSources.forEach((source, index) => {
    const cell = sourceRow.getCell(index + 1);
    cell.value = source;
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: colorMap[source] }
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
    cell.font = { bold: true };
  });
  sourceRow.height = 20;
  sourceRow.commit();

  // === 📊 Tableaux multi-services ===
  const groupedByService = new Map<string, IImprovementJournal[]>();
  data.forEach(journal => {
    const service = journal.serviceLibelle || 'Inconnu';
    if (!groupedByService.has(service)) {
      groupedByService.set(service, []);
    }
    groupedByService.get(service)!.push(journal);
  });

  // Largeurs fixes des colonnes
const fixedWidths = [8, 12, 8, 15, 12, 16, 30, 25, 25, 15, 14, 14, 14, 10, 25, 20];
sheet.columns.forEach((col, i) => {
  col.width = fixedWidths[i] ?? 15;
});

  let currentRow = 9;

 
  groupedByService.forEach((journaux, service) => {
  // 🏷️ Titre par service
 
  const titleCell = sheet.getCell(`A${currentRow}`);
titleCell.value = `Journaux d'amélioration pour service ${service}`.toUpperCase();
titleCell.font = { bold: true, size: 12 };
titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
titleCell.fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFB4C6E7' } // Ta couleur personnalisée
};

sheet.getRow(currentRow).height = 50; 

// Fusionner les 10 cellules de la colonne A à J sur la ligne currentRow
sheet.mergeCells(currentRow, 1, currentRow, 16);
  // currentRow++;
  currentRow += 2;

  // 🧾 En-têtes
  const headerRow = sheet.insertRow(currentRow, headers);
  headerRow.height = 60; // 🌟 Même hauteur que les données pour meilleure visibilité
  headerRow.font = { bold: true };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  headerRow.eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };
    cell.border = {
      top: { style: 'thin' },
      left: { style: 'thin' },
      bottom: { style: 'thin' },
      right: { style: 'thin' },
    };
  });
  currentRow++;

  // 📄 Données
  for (let journal of journaux) {
    const rowData = [
      journal.id ?? '',
      journal.actionNumber ?? '',
      journal.year,
      journal.serviceLibelle,
      journal.source,
      journal.detectionDate,
      journal.description,
      journal.cause,
      journal.actions,
      journal.responsible,
      journal.plannedDate,
      journal.startDate,
      journal.endDate,
      journal.effective,
      journal.triggeredAction,
      journal.riskChange,
    ];

    const row = sheet.insertRow(currentRow, rowData);
    row.height = 60;
    row.eachCell(cell => {
      cell.alignment = {
        vertical: 'middle',
        horizontal: 'left',
        wrapText: true
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });
    currentRow++;
  }

  // 🧱 Espace entre services
  currentRow += 2;
});


 

  // 💾 Export
  const buffer = await workbook.xlsx.writeBuffer();
  FileSaver.saveAs(new Blob([buffer]), `${fileName}.xlsx`);
}

}
