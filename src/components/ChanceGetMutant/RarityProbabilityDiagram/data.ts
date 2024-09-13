export const buttonGroupDataRow = [
    {
        id: 1,
        text: 'Rarity',
        checked: true,
    },
    {
        id: 3,
        text: 'Genotype',
        checked: false,
    },
];

export const rarityProbabilityDiagramDataRow = {
    chart: {
        type: 'pie',
        backgroundColor: 'transparent',
        enabled: false,
        animation: true,
        spacingTop: 0,
        spacingRight: 0,
        spacingBottom: 0,
        spacingLeft: 0,
        plotBorderWidth: 0,
        marginRight: 0,
        marginLeft: 0,
        marginTop: 0,
        marginBottom: 0,
        height: 200,
    },
    title: {
        style: {
            display: 'none',
        },
    },
    plotOptions: {
        pie: {
            allowPointSelect: true,
            cursor: 'pointer',
            dataLabels: {
                enabled: false,
            },
        },
    },
    credits: {
        enabled: false,
    },
    series: [
        {
            data: [],
        },
    ],
};
