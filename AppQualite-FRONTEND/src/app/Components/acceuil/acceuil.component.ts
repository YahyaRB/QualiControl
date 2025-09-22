import {
  Component,
  OnInit,
  ViewChild
} from '@angular/core';
import { ApexNonAxisChartSeries } from "ng-apexcharts";

import {
  ChartComponent,
  ApexAxisChartSeries,
  ApexChart,
  ApexXAxis,
  ApexYAxis,
  ApexDataLabels,
  ApexTooltip,
  ApexFill,
  ApexPlotOptions,
  ApexAnnotations,
  ApexStroke,
  ApexGrid,
  ApexTitleSubtitle,
  ApexTheme
} from "ng-apexcharts";

import { StatistiqueService } from "../../Services/statistique.service";
import { IServiceMoyenneMois } from "../../Services/Interfaces/iservice-moyenne-mois";
import {IServiceMoyenne, ServService} from "../../Services/serv.service";
import { IMoyenneAnnuelle } from "../../Services/Interfaces/imoyenne-annuelle";
import {DetailindicateurService} from "../../Services/detailindicateur.service";
import {Idetailindicateur} from "../../Services/Interfaces/idetailindicateur";
import {ROLES_ADMIN_QUALITE} from "../../Roles";
import { ROLES_UTILISATEUR } from '../../Roles';
import { RoleService } from 'src/app/Services/role.service';
import { AuthService } from '../../Auth/services/auth.service';

export type ChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  dataLabels: ApexDataLabels;
  fill?: ApexFill;
  theme?: ApexTheme;
  tooltip: ApexTooltip;
  title?: ApexTitleSubtitle;
  plotOptions?: ApexPlotOptions;
  annotations?: ApexAnnotations;
  stroke?: ApexStroke;
  grid?: ApexGrid;
  colors?: string[];
};
export type RadialChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  plotOptions: ApexPlotOptions;
  fill: ApexFill;
  stroke: ApexStroke;
};

@Component({
  selector: 'app-acceuil',
  templateUrl: './acceuil.component.html',
  styleUrls: ['./acceuil.component.css']
})
export class AcceuilComponent implements OnInit {
  @ViewChild("chart") chart: ChartComponent;
  public chartMensuelOptions: Partial<ChartOptions> = {};
  public chartAnnuelOptions: Partial<ChartOptions> = {};
  public barChartOptions: Partial<ChartOptions> = {};
  chartRadialOptions: Partial<RadialChartOptions> = {};
  detailIndicateurs:Idetailindicateur[]=[];
  moyenne : number;
  countAllDetailIndicateur: number;
  countAllIndicateurs: number;
  countAllServices: number;
  currentUserServiceId: string;
  currentYear: number = new Date().getFullYear();

  constructor(
    private statistiqueService: StatistiqueService,
    private servService: ServService,
    private detIndicateurService: DetailindicateurService,
    private roleService: RoleService,
    private authService: AuthService // Injecter le nouveau service
  ) {}

  getFilteredPosts(): any[] {
    // Si l'utilisateur est admin, on retourne tous les indicateurs
    if (this.hasRoleGroup(this.ROLES_ADMIN_QUALITE)) {
      return this.detailIndicateurs;
    }

    // Si c'est un simple utilisateur, on filtre les indicateurs de son service
    if (this.hasRoleGroup(this.ROLES_UTILISATEUR)) {
      return this.detailIndicateurs.filter(post => post.indicateur.service.libelle === this.currentUserServiceId);
    }

    // Par défaut, on retourne rien ou un tableau vide
    return [];
  }

  ngOnInit(): void {
    this.statistiqueService.getMoyennesMensuellesParService().subscribe(data => {
      const currentYear = new Date().getFullYear();
      const dataFiltered = data.filter(item => item.annee === currentYear);
      console.log('Données filtrées pour l\'année', currentYear, dataFiltered);
      this.chartMensuelOptions = this.buildChartOptions(dataFiltered);
    });

    this.statistiqueService.getMoyennesAnnuelles().subscribe(data => {
      this.chartAnnuelOptions = this.buildChartOptionsForAnnee(data);
    });

    // Moyenne par service pour l'année en cours (bar chart)
    const anneeCourante = new Date().getFullYear();
    this.servService.getServicesAvecMoyenneAvecAnnee(anneeCourante).subscribe(data => {
      console.log("Données des moyennes par service pour l'année " + anneeCourante + " :", data);
      this.barChartOptions = this.buildBarChartOptions(data);
    })

    // Moyenne globale (radial chart)
    this.statistiqueService.getMoyenneGlobale().subscribe((moyenne: number) => {
      this.moyenne = moyenne;
      this.chartRadialOptions = this.buildRadialChartOptions(moyenne);
    });

    this.detIndicateurService.getAll().subscribe(data => {
      this.detailIndicateurs = data
        .sort((a, b) => b.id - a.id) // Remplace `id` par `dateCreation` si nécessaire
        .slice(0, 10)
      console.log("Détails des indicateurs:", this.detailIndicateurs)
    });

    const currentYear = new Date().getFullYear();
    this.statistiqueService.getCountAll(currentYear).subscribe(data => {
      console.log("Données reçues:", data);
      this.countAllDetailIndicateur = data[0];
      this.countAllIndicateurs = data[1];
      this.countAllServices = data[2];
    });

    // CORRECTION: Utiliser le nouveau service AuthService
    const currentUser = this.authService.getCurrentUser();
    this.currentUserServiceId = currentUser?.service?.libelle;
  }

  hasRoleGroup(rolesToCheck:string[]):boolean {
    return this.roleService.hasRoleGroup(rolesToCheck);
  }

  private buildChartOptions(data: IServiceMoyenneMois[]): Partial<ChartOptions> {
    const now = new Date();
    const currentYear = now.getFullYear();

    const startOfYear = new Date(currentYear, 0, 1).getTime();
    // petit tampon fin d'année pour éviter la coupe sur déc. (+15 jours)
    const endOfYear = new Date(currentYear, 11, 31).getTime() + 15 * 24 * 60 * 60 * 1000;

    // --- paramètres de taille des bulles ---
    const MIN_R = 1;  // rayon min (px)
    const MAX_R = 100;  // rayon max (px)

    // Tous les services uniques
    const allServices = [...new Set(data.map(d => d.serviceLibelle))];

    const series = allServices.map(service => {
      const donneesService = data.filter(d => d.serviceLibelle === service && d.annee === currentYear);

      // 12 mois, valeurs par défaut à null
      const valeursParMois: { x: number; y: number | null; z: number | null }[] =
        Array.from({ length: 12 }, (_, i) => {
          const timestamp = new Date(currentYear, i, 1).getTime();
          return { x: timestamp, y: null, z: null };
        });

      // Remplir les valeurs existantes
      donneesService.forEach(d => {
        const index = d.mois - 1;
        const timestamp = new Date(currentYear, index, 1).getTime();

        // y = moyenne ; z = normalisée dans [MIN_R, MAX_R] pour contrôler la taille
        const yVal = d.moyenne ?? 0;
        const zNorm = MIN_R + (Math.max(0, Math.min(100, yVal)) / 100) * 100;

        valeursParMois[index] = {
          x: timestamp,
          y: yVal,
          z: zNorm
        };
      });

      return {
        name: service,
        data: valeursParMois
      };
    });

    return {
      series,
      chart: {
        height: 500,
        type: "bubble",
        zoom: { enabled: false },
        toolbar: {
          show: true,
          tools: { zoom: false, zoomin: false, zoomout: false, pan: false, reset: false }
        }
      },

      // ⇩⇩ bulles petites et bornées
      plotOptions: {
        bubble: {
          minBubbleRadius: MIN_R,   // taille min en pixels
          maxBubbleRadius: MAX_R    // taille max en pixels
        }
      },

      dataLabels: { enabled: false },
      fill: { type: "gradient" },

      xaxis: {
        type: "datetime",
        min: startOfYear,
        max: endOfYear,
        tickAmount: 12,
        labels: {
          rotate: 0,
          style: { fontSize: "12px" },
          // ✅ respecter la signature ApexCharts
          formatter: (value: string, timestamp?: number) => {
            // pour les axes datetime, Apex fournit souvent 'timestamp'
            const ts = typeof timestamp === "number" ? timestamp : Number(value);
            const date = new Date(ts);
            const month = date.toLocaleString("default", { month: "short" });
            const year = date.getFullYear().toString().slice(-2);
            return `${month}/${year}`;
          }
        },
        title: { text: "Mois" }
      },


      yaxis: {
        min: 0,
        max: 100,
        labels: {
          // 2 décimales sur l’axe Y
          formatter: (val: number) => `${Number(val).toFixed(2)}%`
        },
        title: { text: "Moyenne (%)" }
      },

      // ⇩⇩ tooltip 100% custom (pas de "Size", valeur à 2 décimales)
      tooltip: {
        enabled: true,
        custom: function ({ series, seriesIndex, dataPointIndex, w }) {
          const point = w.config.series[seriesIndex].data[dataPointIndex];
          const service = w.config.series[seriesIndex].name;
          const moyenne = (point?.y ?? 0);
          const date = new Date(point?.x ?? 0);
          const month = date.toLocaleString("default", { month: "long" });
          const year = date.getFullYear().toString().slice(-2);

          return `
          <div style="padding:6px 8px">
            <div style="font-weight:600">${month} / ${year} : ${service}</div>

            <div>${Number(moyenne).toFixed(2)} %</div>
          </div>
        `;
        }
      },

      theme: { palette: "palette2" },

      title: {
        text: `Moyenne mensuelle par service (${currentYear})`,
        align: "center"
      },

      // (optionnel) un léger grid pour la lisibilité
      grid: { strokeDashArray: 3 }
    };
  }


  private buildBarChartOptions(data: IServiceMoyenne[]): Partial<ChartOptions> {
    const valuesMap = new Map<string, number>();
    data.forEach(d => {
      const label = d.libelle;
      valuesMap.set(label, (valuesMap.get(label) || 0) + d.moyenne);
    });

    return {
      series: [{ name: "Moyenne", data: Array.from(valuesMap.values()) }],
      chart: {
        height: 450,
        type: "bar",
        toolbar: {
          show: true,
          tools: {
            download: true,
            selection: false,
            zoom: false,
            zoomin: false,
            zoomout: false,
            pan: false,
            reset: true
          }
        }
      },
      plotOptions: {
        bar: { columnWidth: "50%" }
      },
      dataLabels: { enabled: false },
      stroke: { width: 2 },
      tooltip: {
        y: {
          formatter: (val: number) => `${val.toFixed(2)}%`
        }
      },
      grid: {
        row: {
          colors: ["#fff", "#f2f2f2"]
        }
      },
      xaxis: {
        labels: { rotate: -45 },
        categories: Array.from(valuesMap.keys()),
        tickPlacement: "on"
      },
      yaxis: {
        min: 0,
        max: 100,
        labels: {
          formatter: (val: number) => `${Math.round(val)}%`
        },
        title: {
          text: "Moyenne (%)"
        }
      },
      fill: {
        type: "gradient",
        gradient: {
          shade: "light",
          type: "horizontal",
          shadeIntensity: 0.25,
          inverseColors: true,
          opacityFrom: 0.85,
          opacityTo: 0.85,
          stops: [50, 0, 100]
        }
      },
      title: { text: "Moyenne par service" },
      theme: { palette: "palette3" },
      colors: ["#008FFB"]
    };
  }
  buildChartOptionsForAnnee(data: IMoyenneAnnuelle[]): Partial<ChartOptions> {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => (currentYear - 4 + i).toString());
    const yearToMoyenne = new Map(data.map(d => [d.annee.toString(), parseFloat(d.moyenne.toFixed(2))]));

    return {
      series: [
        {
          name: "Moyenne annuelle",
          data: years.map(year => yearToMoyenne.get(year) || 0)
        }
      ],
      chart: {
        type: "bar",
        height: 450,
        toolbar: {
          show: true,
          tools: { download: true, selection: false, zoom: false, zoomin: false, zoomout: false, pan: false, reset: true }
        }
      },
      plotOptions: {
        bar: {
          horizontal: true,
          dataLabels: {
            position: "center" // <-- centrer le texte dans la barre
          }
        }
      },
      dataLabels: {
        enabled: true,
        formatter: (val) => `${val}%`,
        style: { colors: ["#fff"], fontWeight: 700 }, // optionnel: meilleure lisibilité
        background: { enabled: false }               // optionnel: pas de fond derrière le texte
      },
      xaxis: {
        min: 0,
        max: 100,
        tickAmount: 10,
        categories: years,
        labels: { formatter: (val) => `${val}%` },
        title: { text: "Moyenne (%)" }
      },
      yaxis: { title: { text: "Années" } },
      tooltip: { enabled: true, y: { formatter: (val) => `${val}%` } },
      title: { text: "Moyenne annuelle globale par service (5 dernières années)", align: "center" },
      fill: { type: "solid" },
      colors: ["#008FFB", "#00E396", "#FEB019", "#FF4560", "#775DD0"]
    };
  }


  // Chart 4 : Radial moyenne globale
  buildRadialChartOptions(val: number): Partial<RadialChartOptions> {
    return {
      series: [val],
      chart: {
        height: 350,
        type: "radialBar",
        toolbar: { show: true }
      },
      plotOptions: {
        radialBar: {
          startAngle: -135,
          endAngle: 225,
          hollow: {
            size: "70%",
            background: "#fff",
            dropShadow: { enabled: true, top: 3, blur: 4, opacity: 0.24 }
          },
          track: {
            background: "#fff",
            strokeWidth: "67%",
            dropShadow: { enabled: true, top: -3, blur: 4, opacity: 0.35 }
          },
          dataLabels: {
            name: { show: true, color: "#888", fontSize: "17px" },
            value: {
              formatter: val => `${parseInt(val.toString(), 10)}%`,
              color: "#111", fontSize: "36px", show: true
            }
          }
        }
      },
      fill: {
        type: "gradient",
        gradient: {
          shade: "dark", type: "horizontal", shadeIntensity: 0.5,
          gradientToColors: ["#ABE5A1"], opacityFrom: 1, opacityTo: 1, stops: [0, 100]
        }
      },
      stroke: { lineCap: "round" },
      labels: ["Moyenne Globale"]
    };
  }

  protected readonly ROLES_ADMIN_QUALITE = ROLES_ADMIN_QUALITE;
  protected readonly ROLES_UTILISATEUR = ROLES_UTILISATEUR;
}
