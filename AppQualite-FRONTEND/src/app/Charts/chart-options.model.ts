/*
import {
    ApexAxisChartSeries,
    ApexChart,
    ApexXAxis,
    ApexYAxis,
    ApexDataLabels,
    ApexTooltip,
    ApexFill,
    ApexPlotOptions,
    ApexTitleSubtitle,
    ApexTheme,
    ApexAnnotations,
    ApexStroke,
    ApexGrid
} from "ng-apexcharts";
import {IServiceMoyenneMois} from "../Services/Interfaces/iservice-moyenne-mois";

export type ChartOptions = {
    series: ApexAxisChartSeries;
    chart: ApexChart;
    xaxis: ApexXAxis;
    yaxis: ApexYAxis;
    dataLabels: ApexDataLabels;
    tooltip: ApexTooltip;
    title: ApexTitleSubtitle;
    fill?: ApexFill;
    theme?: ApexTheme;
    plotOptions?: ApexPlotOptions;
    annotations?: ApexAnnotations;
    stroke?: ApexStroke;
    grid?: ApexGrid;
    colors?: string[]; // ✅ Ajoute cette ligne
};

/!** Convertit les données en format BubbleChart *!/
export function convertToBubbleSeries(data: IServiceMoyenneMois[]): ApexAxisChartSeries {
  const currentYear = new Date().getFullYear();
  const grouped = new Map<string, { x: number, y: number, z: number }[]>();

  const SCALE = 0.2;  // réduit la taille à 20%
  const MIN_R = 2, MAX_R = 4;      // alternative: normaliser sur un intervalle

  for (const item of data) {
    if (item.annee >= currentYear - 4 && item.annee <= currentYear && item.mois >= 1 && item.mois <= 12) {
      const timestamp = new Date(item.annee, item.mois - 1, 1).getTime();
      if (!grouped.has(item.serviceLibelle)) grouped.set(item.serviceLibelle, []);

      grouped.get(item.serviceLibelle)!.push({
        x: timestamp,
        y: item.moyenne,
        // Choisis l’une des deux lignes suivantes :

        z: MIN_R + (item.moyenne / 100) * (MAX_R - MIN_R)         // 1) simple réduction

        // z: MIN_R + (item.moyenne / 100) * (MAX_R - MIN_R) // 2) normalisation
      });
    }
  }

  return Array.from(grouped.entries()).map(([key, val]) => ({ name: key, data: val }));
}


/!** Construit les options complètes du graphique *!/
export function buildChartOptions(data: IServiceMoyenneMois[]): Partial<ChartOptions> {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const startOfYear = new Date(currentYear, 0, 1).getTime();
  const endOfCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getTime();

  return {
    series: convertToBubbleSeries(data),
    chart: { height: 500, type: "bubble", zoom: { enabled: true, type: "x" }, toolbar: { autoSelected: "zoom" } },
    plotOptions: {
      bubble: {
        minBubbleRadius: 2,
        maxBubbleRadius: 4
      }
    },
    dataLabels: { enabled: false },
    fill: { type: "gradient" },
    xaxis: {
      type: "datetime",
      min: startOfYear,
      max: endOfCurrentMonth,
      labels: {
        formatter: (val) => {
          const date = new Date(val);
          const month = date.toLocaleString("default", { month: "short" });
          const year = date.getFullYear().toString().slice(-2);
          return `${month}/${year}`;
        }
      }
    },
    yaxis: { min: 0, max: 100, labels: { formatter: (val) => `${val}%` } },
    tooltip: {
      enabled: true,
      custom: function({ series, seriesIndex, dataPointIndex, w }) {
        const data = w.config.series[seriesIndex].data[dataPointIndex];
        const service = w.config.series[seriesIndex].name;
        const moyenne = data.y.toFixed(2); // ✅ 2 décimales

        // ⚡️ On n’affiche pas data.z (size)
        return `
      <div style="padding:5px;">
        <strong>${service}</strong><br/>
        ${moyenne} %
      </div>
    `;
      }

    },
    theme: { palette: "palette2" },
    title: { text: "Moyenne mensuelle par service" }
  };
}
*/
