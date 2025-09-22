// src/app/Charts/bar-chart-options.model.ts

import {
    ApexAxisChartSeries,
    ApexChart,
    ApexDataLabels,
    ApexPlotOptions,
    ApexYAxis,
    ApexAnnotations,
    ApexFill,
    ApexStroke,
    ApexGrid,
    ApexTooltip,
    ApexTitleSubtitle,
    ApexTheme
} from "ng-apexcharts";

import { IServiceMoyenne } from "../Services/serv.service";

/**
 * Type spécifique pour les graphiques en barres verticales par service
 */
export type BarChartOptions = {
    series: ApexAxisChartSeries;
    chart: ApexChart;
    dataLabels: ApexDataLabels;
    plotOptions: ApexPlotOptions;
    yaxis: ApexYAxis;
    xaxis: any;
    annotations?: ApexAnnotations;
    fill?: ApexFill;
    stroke?: ApexStroke;
    grid?: ApexGrid;
    tooltip: ApexTooltip;
    title?: ApexTitleSubtitle;
    theme?: ApexTheme;
    colors?: string[];
};

/**
 * Fonction de construction d’un graphique à barres pour les moyennes par service
 */
/*export function buildBarChartOptions(data: IServiceMoyenne[]): Partial<BarChartOptions> {
    const categories = data.map(d => d.libelle);
    const valuesMap = new Map<string, number>();

    data.forEach(d => {
        const label = `${d.libelle}`;
        valuesMap.set(label, (valuesMap.get(label) || 0) + d.moyenne);
    });

    return {
        series: [
            {
                name: "Moyenne",
                data: Array.from(valuesMap.values())
            }
        ],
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
            bar: {
                columnWidth: "50%"
            }
        },
        dataLabels: {
            enabled: false
        },
        stroke: {
            width: 2
        },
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
            labels: {
                rotate: -45
            },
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
        title: {
            text: "Moyenne par service"
        },
        theme: {
            palette: "palette3"
        },
        colors: ["#008FFB"]
    };
}

// ✅ EXPORT EXPLICITE
export { buildBarChartOptions };*/
