import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import {
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexTitleSubtitle,
  ChartComponent,
  ApexDataLabels,
  ApexTooltip
} from 'ng-apexcharts';
import { ActivatedRoute } from "@angular/router";
import { Ivaleurindicateur } from "../../../Services/Interfaces/ivaleurindicateur";
import { ValeurindicateurService } from "../../../Services/valeurindicateur.service";
import { DetailindicateurService } from "../../../Services/detailindicateur.service";

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  title: ApexTitleSubtitle;
  dataLabels: ApexDataLabels;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-chart-indicateur',
  templateUrl: './chart-indicateur.component.html'
})
export class ChartIndicateurComponent implements OnInit, AfterViewInit {
  @ViewChild('chart') chart!: ChartComponent;

  valeurIndicateur!: Ivaleurindicateur;
  id!: number;
  year!: number;
  titre!: string;

  public chartOptions: Partial<ChartOptions> = {
    series: [{
      name: "Valeurs",
      data: []
    }],
    chart: {
      type: "bar",
      height: 450
    },
    title: {
      text: ''
    },
    xaxis: {
      categories: ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"]
    },
    dataLabels: {
      enabled: true,
      formatter: (val: number) => `${val}%` // Affiche % sur la barre
    },
    tooltip: {
      y: {
        formatter: (val: number) => `${val}%` // Affiche % dans le tooltip
      }
    }
  };

  constructor(
    private valeurIndicateurService: ValeurindicateurService,
    private detailIndicateurService: DetailindicateurService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.id = +this.route.snapshot.paramMap.get('id')!;

    this.valeurIndicateurService.getById(this.id).subscribe(valeur => {
      this.valeurIndicateur = valeur;
      this.year = valeur.annee;

      const indicateurId = valeur.indicateur.id;

      this.detailIndicateurService.getParMois(this.year, indicateurId).subscribe(details => {
        const valeurs = Array(12).fill(0);
        details.forEach(d => {
          if (d.mois >= 1 && d.mois <= 12) {
            const valeurNum = parseFloat(d.valeur?.toString().replace(',', '.') || '0');
            valeurs[d.mois - 1] = isNaN(valeurNum) ? 0 : valeurNum;
          }
        });

        // ✅ Mettre à jour la série
        this.chartOptions.series = [{
          name: "Valeurs",
          data: valeurs
        }];

        this.titre = `${valeur.indicateur.service.libelle} - ${valeur.indicateur.libelle} - ${valeur.annee}`;
        this.chartOptions.title = { text: this.titre };

        // ✅ Forcer la mise à jour du graphique
        if (this.chart) {
          this.chart.updateOptions(this.chartOptions as any);
        }
      });
    });
  }

  ngAfterViewInit() {
    const modal = document.getElementById('modal-indicateur');
    if (modal) {
      modal.addEventListener('shown.bs.modal', () => {
        setTimeout(() => {
          if (this.chart) {
            this.chart.updateOptions(this.chartOptions as any);
          }
        }, 100);
      });
    }
  }
}
