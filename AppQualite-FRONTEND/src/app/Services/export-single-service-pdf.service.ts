import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Iindicateur } from './Interfaces/iindicateur';
import { Ivaleurindicateur } from './Interfaces/ivaleurindicateur';
import { Idetailindicateur } from './Interfaces/idetailindicateur';
import { logoBase64 } from '../../logobase64.js';

@Injectable({ providedIn: 'root' })
export class ExportIndicateursServicePDF {
  private getMoisColonnes(annee: number): string[] {
    const mois = ['janv', 'févr', 'mar', 'avr ', 'mai ', 'juin ', 'juil ', 'août', 'sept', 'oct ', 'nov ', 'déc '];
    return mois.map(m => `${m}-${String(annee).slice(2)}`);
  }

  private getMoyenneValeurs(valeurs: (number | string)[]): string {
    const nums = valeurs
      .map(v => typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')))
      .filter(n => !isNaN(n));
    if (nums.length === 0) return '';
    const somme = nums.reduce((acc, val) => acc + val, 0);
    return (somme / nums.length).toFixed(2).replace('.', ',');
  }

  exportSingleServicePDF(
    serviceNom: string,
    annee: number,
    indicateurs: Iindicateur[],
    valeurs: Ivaleurindicateur[],
    details: Idetailindicateur[]
  ) {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a3'
    });

    const moisCols = this.getMoisColonnes(annee);

    doc.addImage(logoBase64, 'PNG', 10, 10, 40, 20);

    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    const widthOfPage = doc.internal.pageSize.getWidth();

doc.text('TABLEAU DE BORD DES PROCESSUS', widthOfPage / 2, 15, { align: 'center' });
doc.text(`Service : ${serviceNom}`, widthOfPage / 2, 22, { align: 'center' });
doc.text(`Année : ${annee}`, widthOfPage / 2, 28, { align: 'center' });
    // doc.text('TABLEAU DE BORD DES PROCESSUS', 150, 15, { align: 'center' });
    // doc.setFontSize(10);
    // doc.setFont(undefined, 'normal');
    // doc.text(`Service : ${serviceNom}`, 150, 22, { align: 'center' });
    // doc.text(`Année : ${annee}`, 150, 28, { align: 'center' });
    // doc.text(`Date : ${new Date().toLocaleDateString('fr-FR')}`, 270, 15, { align: 'center' });
    doc.text(`Date : ${new Date().toLocaleDateString('fr-FR')}`, widthOfPage / 2, 34, { align: 'center' });

    const head = [[
      'SERVICE', 'AXE', 'INDICATEUR', 'FORMULE', 'PÉRIODICITÉ', 'RESPONSABLE',
      'CIBLE', 'OBJECTIF',
      ...moisCols,
      'MOYENNE', 'TENDANCE', 'RECOMMANDATIONS']];

    const body: any[] = [];
    const nombreIndicateurs = indicateurs.length;
    let isFirst = true;

    for (const indic of indicateurs) {
      const val = valeurs.find(v => v.indicateur.id === indic.id);
      const isPourcentage = (indic.type_calcul || '').toLowerCase() === 'pourcentage';
      const periodicite = (indic.periodicite || '').toLowerCase();

      const detailParMois = moisCols.map((_, i) => {
        const moisIndex = i + 1;
        const d = details.find(d => d.indicateur.id === indic.id && d.annee === annee
           && d.mois === moisIndex
          );
        return d?.valeur ?? '';
      });

      let moisFusionnes: any[] = [];

      if (periodicite === 'annuelle') {
        const moyenne = this.getMoyenneValeurs(detailParMois);
        moisFusionnes.push({ content: isPourcentage ? (moyenne ? `${moyenne} %` : '') : moyenne, colSpan: 12 });
      } else if (periodicite === 'trimestriel') {

              for (let i = 0; i < 4; i++) {
        const valeur = detailParMois[i]; // Prendre directement les 4 valeurs calculées
        const content = isPourcentage && valeur ? `${valeur} %` : valeur || '';
        moisFusionnes.push({ content, colSpan: 3 });
      }

          }else if (periodicite === 'semestriel') {
                 for (let i = 0; i < 2; i++) {
        const valeur = detailParMois[i]; // Prendre directement les 4 valeurs calculées
        const content = isPourcentage && valeur ? `${valeur} %` : valeur || '';
        moisFusionnes.push({ content, colSpan: 6 });
      }
          } else {
        moisFusionnes = detailParMois.map(v => ({ content: isPourcentage && v !== '' ? v + ' %' : v }));
      }

      const moyenne = this.getMoyenneValeurs(detailParMois);
      const formattedMoy = isPourcentage && moyenne ? `${moyenne} %` : moyenne;

      const row = [
        ...(isFirst ? [{ content: serviceNom, rowSpan: nombreIndicateurs }] : []),
        { content: indic.axe },
        { content: indic.libelle },
        { content: indic.formule_calcul },
        { content: indic.periodicite },
        { content: indic.responsable_calcul },
        // { content: isPourcentage ? `${val?.valeurCible ?? ''} %` : val?.valeurCible ?? '' },
        // { content: isPourcentage ? `${val?.objectif ?? ''} %` : val?.objectif ?? '' },
         { content: isPourcentage ? `${indic?.valeurCible ?? ''} ` : indic?.valeurCible ?? '' },
        { content: isPourcentage ? `${indic?.objectif ?? ''} ` : indic?.objectif ?? '' },
        ...moisFusionnes,
        { content: formattedMoy },
        { content: '' },
        { content: '' }
      ];

      body.push(row);
      isFirst = false;
    }

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 10;
    const usablePageWidth = pageWidth - 2 * margin;

    const poidsColonnes = [3, 1.5, 4, 3, 2, 2, 2, 2];
    const poidsMois = new Array(12).fill(1.5);
    const poidsFinaux = [2, 2, 3];
    const poidsTotaux = [...poidsColonnes, ...poidsMois, ...poidsFinaux];

    const sommePoids = poidsTotaux.reduce((a, b) => a + b, 1);
    const largeursColonnes = poidsTotaux.map(p => (p / sommePoids) * usablePageWidth);

    const columnStyles: { [key: number]: any } = {};
    largeursColonnes.forEach((largeur, idx) => {
      columnStyles[idx] = { cellWidth: largeur, halign: 'center', valign: 'middle' };
    });
    columnStyles[2].halign = 'left';
    columnStyles[0].fontStyle = 'bold';

    autoTable(doc, {
      startY: 60,
      head: head,
      body: body,
      styles: {
        fontSize: 8,
        cellPadding: 3,
        valign: 'middle',
        lineColor: [220, 220, 220],
        lineWidth: 0.2
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      columnStyles: columnStyles,
      headStyles: {
        // fillColor: [41, 128, 185],
          fillColor: [139, 69, 19], //marron
        textColor: 255,
        fontStyle: 'bold',
        halign: 'center',
        valign: 'middle'
      },
      didDrawPage: (data) => {
        const pageHeight = doc.internal.pageSize.height;
        doc.setFontSize(8);
        doc.text(
          "Toute communication de ce document est interdite sans autorisation de la direction RICHE BOIS",
          data.settings.margin.left,
          pageHeight - 15
        );
        doc.text(
          "Veuillez vérifier ce document avant toute utilisation",
          data.settings.margin.left,
          pageHeight - 10
        );
      }
    });

    doc.save(`Indicateurs_${serviceNom}_${annee}.pdf`);
  }
}
