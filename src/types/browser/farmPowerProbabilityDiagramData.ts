export type FarmPowerProbabilityDiagramData = {
    chart: {
        type: string;
        backgroundColor: string;
        enabled: boolean;
        animation: boolean;
        spacingTop: number;
        spacingRight: number;
        spacingBottom: number;
        spacingLeft: number;
        plotBorderWidth: number;
        marginRight: number;
        marginLeft: number;
        marginTop: number;
        marginBottom: number;
        height: number;
        legend: boolean;
    };
    title: {
        text: null;
    };
    credits: {
        enabled: boolean;
    };
    plotOptions: {
        series: {
            animation: boolean;
            dataLabels: {
                enabled: boolean;
            };
        };
        pie: {
            allowPointSelect: boolean;
            cursor: string;
            dataLabels: {
                enabled: boolean;
            };
            showInLegend: boolean;
            shadow: boolean;
            borderWidth: number;
        };
    };
    tooltip: {
        enabled: boolean;
        formatter: () => void;
    };
    series: Array<{
        name: string;
        enabled: boolean;
        minPointSize: number;
        innerSize: string;
        zMin: number;
        data: unknown[];
    }>;
};
