import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { logoBase64 } from '../../logobase64.js';

@Injectable({
  providedIn: 'root'
})
export class ExportJournalsPdfService {

  constructor() { }

exportSingleService(journaux: any[], serviceNom: string, annee: number) {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a3'
    });

    const pageWidth = doc.internal.pageSize.getWidth();

    // --- 1. Ajouter le logo ---
    doc.addImage(logoBase64, 'PNG', 10, 10, 60, 30); // x, y, width, height

    // --- 2. Ajouter le titre principal centré ---
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text("JOURNAL D'AMÉLIORATION DE "+journaux[0].serviceLibelle.toUpperCase()+" "+annee, pageWidth / 2, 27, { align: 'center' });

    // --- 3. Informations supplémentaires (statique + dynamique) ---
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    const infoStartY = 30;
    const infoLigneHeight = 7;


    // --- 4. Tableau dynamique ---
    const head = [['ID', 'N° de laction', 'ANNEE', 'Service', 'Source de la non-conformité', 'Date de détection de la non-conformité',
    'Description de la non-conformité', 'Cause/Conséquences', 'Actions (curative, corrective et par rapport aux NC similaires)',
      'Responsable', 'Date prévue', 'Date début daction', 'Date fin daction', 'Action Efficace (Oui/Non)',
      'Déclenchement nouvelle action', 'Nécessitée de modifier les risques'
    ]];
    const body = journaux.map(j => [
      j.id || '',
  j.actionNumber || '',
  j.year || '',
  j.serviceLibelle || '',
  j.source || '',
  j.detectionDate || '',
  j.description || '',
  j.cause || '',
  j.actions || '',
  j.responsible || '',
  j.plannedDate || '',
  j.startDate || '',
  j.endDate || '',
  j.effective || '',
  j.triggeredAction || '',
  j.riskChange || ''
    ]);
console.log('📋 Corps du tableau :', body);
    autoTable(doc, {
      startY: infoStartY + 4 * infoLigneHeight + 5, // espace sous les infos
      head,
      body,
      styles: {
        fontSize: 9,
        cellPadding: 3,
        valign: 'middle',
        halign: 'center'
      },
      headStyles: {
        // fillColor: [63, 81, 181], // bleu foncé
        fillColor: [139, 69, 19], //marron
        textColor: 255,
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [240, 240, 240]
      },
      columnStyles: {
        2: { halign: 'left' } // aligner la description à gauche
      },
      didDrawPage: (data) => {
        const pageHeight = doc.internal.pageSize.height;
        doc.setFontSize(8);
        doc.text(
          "Ce document ne doit pas être diffusé sans l'accord de la direction.",
          data.settings.margin.left,
          pageHeight - 10
        );
      }
    });

    doc.save(`Journal_Amelioration_${serviceNom}_${annee}.pdf`);
  }
}
