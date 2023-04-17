import eggIcon from '$/assets/svg/egg.svg';
import duckIcon from '$/assets/svg/duck.svg';
import eggWithInfoIcon from '$/assets/svg/egg-with-info.svg';
import capitalizationIcon from '$/assets/svg/farm-capitalization.svg';
import { Tabs } from '$/components/old-pages/Portfolio/misc';
import { separateThousands } from '$/utils/formatNumber';

const getDuckPrice = ({ loaded, ducksPrice, items }) => {
    if (ducksPrice !== '...') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
            minimumFractionDigits: 0,
        }).format(ducksPrice);
    }

    return loaded && items[Tabs.AllDucks].length === 0 ? '...' : ducksPrice;
};

interface IGetItems {
    loaded: boolean;
    items: { [index: number]: any[] };
    stats: {
        ducksPrice: string;
        eggProductionActive: string;
        eggProduction: string;
        toClaim: string;
    };
}

type TGetItem = {
    icon: string;
    value: string;
    tooltipText: string;
    title: string;
    tooltipValues?: { perMonthProduction: string };
};

const getItems = ({ loaded, items, stats }: IGetItems): TGetItem[] => {
    const { ducksPrice, eggProductionActive, eggProduction, toClaim } = stats;

    return [
        {
            icon: duckIcon,
            value: loaded ? items[Tabs.AllDucks].length : '...',
            tooltipText: 'portfolio.tooltips.ducks_count',
            title: 'portfolio.ducks_number',
        },
        {
            icon: capitalizationIcon,
            value: getDuckPrice({ loaded, ducksPrice, items }),
            tooltipText: 'portfolio.tooltips.farm_capitalization',
            title: 'portfolio.ducks_price',
        },
        {
            value: eggProductionActive === '...' ? eggProductionActive : separateThousands(Number(eggProductionActive)),
            tooltipText: 'portfolio.tooltips.farming_power',
            icon: eggIcon,
            title: 'portfolio.farming_power',
            tooltipValues: { perMonthProduction: eggProduction },
        },
        {
            icon: eggWithInfoIcon,
            value: toClaim === '...' ? toClaim : separateThousands(Number(toClaim)),
            tooltipText: 'portfolio.tooltips.egg_to_claim',
            title: 'portfolio.egg_to_claim',
        },
    ];
};

export default getItems;
