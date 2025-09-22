import { IMoyenneAnnuelle } from "../Services/Interfaces/imoyenne-annuelle";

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

// Type global ChartOptions complet pour les bar charts / bubble charts
export type ChartOptions = {
    series: ApexAxisChartSeries;
    chart: ApexChart;
    xaxis: ApexXAxis;
    yaxis: ApexYAxis;
    dataLabels: ApexDataLabels;
    tooltip: ApexTooltip;
    title: ApexTitleSubtitle;
    fill?: ApexFill;
    plotOptions?: ApexPlotOptions;
    theme?: ApexTheme;
    annotations?: ApexAnnotations;
    stroke?: ApexStroke;
    grid?: ApexGrid;
    colors?: string[];
};

// Type spécifique si tu veux garder un BarChartOptions (facultatif)
export type BarChartOptions = ChartOptions;

/**
 * Génère les options pour le graphique "Moyenne annuelle globale"
 */
export function buildChartOptionsForAnnee(
    data: IMoyenneAnnuelle[]
): Partial<ChartOptions> {
    return {
        series: [
            {
                name: "Moyenne annuelle",
                data: data.map(d => parseFloat(d.moyenne.toFixed(2)))
            }
        ],
        chart: {
            type: "bar",
            height: 400,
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
            bar: {
                horizontal: true,
                dataLabels: {
                    position: 'top'
                }
            }
        },
        dataLabels: {
            enabled: true,
            formatter: (val) => `${val}%`
        },
        xaxis: {
            categories: data.map(d => d.annee.toString()),
            title: {
                text: "Années"
            }
        },
        yaxis: {
            min: 0,
            max: 100,
            labels: {
                formatter: (val) => `${val}%`
            },
            title: {
                text: "Moyenne"
            }
        },
        tooltip: {
            enabled: true,
            y: {
                formatter: (val) => `${val}%`
            }
        },
        title: {
            text: "Moyenne annuelle globale par service (5 dernières années)",
            align: "center"
        },
        colors: ["#008FFB"]
    };
}
