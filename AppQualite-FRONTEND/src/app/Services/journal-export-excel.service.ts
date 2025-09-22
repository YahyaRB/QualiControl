import { Injectable } from '@angular/core';
import { Workbook } from 'exceljs';
import * as FileSaver from 'file-saver';
import { logoBase64 } from "../../logobase64.js";
import { ImagePosition } from 'exceljs';
import { IImprovementJournal } from './Interfaces/iimprovementjournal.js';

@Injectable({
  providedIn: 'root'
})
export class JournalExportExcelService {

  constructor() { }
  async exportJoiurnalExcel(
    data: IImprovementJournal[],
    // data: any[],  
    fileName: string,
    code: string,
    version: string,
    date: string,
    serviceName: string,
    headers: string[],
    allNonConformitiesSources: string[],
     workbook?: Workbook,
  ){
    // const workbook = new Workbook();
         workbook = workbook ?? new Workbook();
    const sheet = workbook.addWorksheet("JOURNAL D'AMELIORATION");

    // 📌 Ajouter le logo (fusion de A1:E5)
    const imageId = workbook.addImage({
      base64: logoBase64.replace(/^data:image\/png;base64,/, ''),
      extension: 'png'
    });
    sheet.mergeCells('A1:F5');
    sheet.addImage(imageId, {
      tl: { col: 0, row: 0 },
      ext: { width: 450, height: 100 },
    } as ImagePosition);
    //  sheet.mergeCells('A1:E5');
    // sheet.addImage(imageId, {
    //   tl: { col: 0, row: 0 },
    //   ext: { width: 250, height: 80 },
    // } as ImagePosition);

// 🟩 "Formulaire" (F1 à J2)
    sheet.mergeCells('G1:K2');
    sheet.getCell('G1').value = 'Formulaire';
    sheet.getCell('G1').alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    // const cellFormulaire = sheet.getCell('F1');
    // cellFormulaire.value = 'Formulaire';
    // cellFormulaire.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    // cellFormulaire.font = { bold: true, size: 12 };
  

    

     // 🟦 "JOURNAL D'AMELIORATION" (A3 à J5)
    sheet.mergeCells('G3:K5');
    const cellJournal = sheet.getCell('G3');
    cellJournal.value = "JOURNAL D'AMELIORATION de "+ serviceName+" "+date.replace(/\//g, '-');
    cellJournal.alignment = { horizontal: 'center', vertical: 'middle' };
    cellJournal.font = { bold: true, size: 14 };
    cellJournal.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };

    // 🟨 Zone dynamique à droite (K1:K5)
    // sheet.mergeCells('L1:P3');
    // const cellCode = sheet.getCell('L1');
    // cellCode.value = `Code : ${code}`;
    // cellCode.alignment = { horizontal: 'center', vertical: 'middle' };

    // sheet.mergeCells('L4:P4');
    // const cellVersion = sheet.getCell('L4');
    // cellVersion.value = `Version : ${version}`;
    // cellVersion.alignment = { horizontal: 'left' };

    // sheet.mergeCells('L5:P5');
    // const cellDate = sheet.getCell('L5');
    // cellDate.value = `Date : ${date}`;
    // cellDate.alignment = { horizontal: 'left' };


//
function generateColor(index: number): string {
  const pastelColors = [
    'FFB6D7A8', // vert clair
    'FF92D050', // vert moyen
    'FF9DC3E6', // bleu clair
    'FFFFFF99', // jaune clair
    'FFB4C6E7', // violet clair
    'FFB7DEE8', // cyan clair
    'FFE2EFDA', // gris clair
    'FFFFD966', // orange clair
    'FFDDDDDD'  // gris doux
  ];
  return pastelColors[index % pastelColors.length];
}

const colorMap: { [key: string]: string } = {};

allNonConformitiesSources.forEach((source, index) => {
  if (source === 'RSK') {
    colorMap[source] = 'FFFF0000'; // Rouge
  } else {
    colorMap[source] = generateColor(index);
  }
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
  cell.font = { bold: true, color: { argb: 'FF000000' } };
});

sourceRow.height = 20;
sourceRow.commit();
//




// Définir manuellement les largeurs raisonnables pour certaines colonnes
const fixedWidths = [8, 12, 8, 15, 12, 12, 30, 25, 25, 15, 12, 12, 12, 10, 25, 15];
sheet.columns.forEach((col, i) => {
  col.width = fixedWidths[i] ?? 15;
});

    // 🔽 Laisser une ligne vide puis insérer les entêtes à partir de ligne 7
    const startRow = 9;
    const headerRow = sheet.insertRow(startRow, headers);
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: 'center' };
    headerRow.eachCell(cell => {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEFEFEF' } };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' },
      };
    });


    

    // 🧾 Insertion des données
    // for (let i = 0; i < data.length; i++) {
    //   const row = sheet.addRow(data[i]);
  
    //   row.eachCell(cell => {
    //     cell.border = {
    //       top: { style: 'thin' },
    //       left: { style: 'thin' },
    //       bottom: { style: 'thin' },
    //       right: { style: 'thin' },
    //     };
    //     cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    //   });
    // }
     // ✅ Ajouter les données ligne par ligne
  for (let journal of data) {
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
const row = sheet.addRow(rowData);
row.height = 60; // 💡 Augmente la hauteur pour faciliter la lecture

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
      // Ajuster largeur colonnes
    // sheet.columns.forEach(column => {
    //   let maxLength = 12;
    //   column.eachCell({ includeEmpty: true }, cell => {
    //     const length = cell.value ? String(cell.value).length : 0;
    //     if (length > maxLength) maxLength = length;
    //   });
    //   column.width = maxLength + 2;
    // });


      // Ajout de bordures à toutes les cellules
    sheet.eachRow((row, rowIndex) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      });
    });

  


   
  }
       // Générer et sauvegarder le fichier
    const buffer = await workbook.xlsx.writeBuffer();
    FileSaver.saveAs(new Blob([buffer]), `${fileName}.xlsx`);
  }
  
}
