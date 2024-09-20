import { TFunction } from 'react-i18next';

import { Tabs, getOrderByTypes } from '$/components/old-pages/Portfolio/misc';

export const DUCK_TABS = [
    Tabs.AllDucks,
    Tabs.OnFarming,
    Tabs.InWars,
    Tabs.OnSale,
    Tabs.InGames,
    Tabs.CanBreed,
    Tabs.DucksIdle,
    Tabs.OnVeggFarming,
];
export const DUCKLING_TABS = [Tabs.BabyDucks, Tabs.GenesisDuckling, Tabs.BredDucklings];
export const TURTLE_TABS = [
    Tabs.Turtles,
    Tabs.TurtlesOnFarming,
    Tabs.TurtlesCanBreed,
    Tabs.TurtlesIdle,
    Tabs.TurtlesOnSale,
];
export const MUTANT_TABS = [Tabs.Mutants, Tabs.MutantsOnFarming, Tabs.MutantsOnSale, Tabs.MutantsIdle];

export const CANINE_TABS = [
    Tabs.Canines,
    Tabs.CaninesOnFarming,
    Tabs.CaninesCanBreed,
    Tabs.CaninesIdle,
    Tabs.CaninesOnSale,
];

export const FELINES_TABS = [
    Tabs.Felines,
    Tabs.FelinesOnFarming,
    Tabs.FelinesCanBreed,
    Tabs.FelinesIdle,
    Tabs.FelinesOnSale,
];

export const REBIRTH_TABS = [
    Tabs.Rebirths,
    Tabs.RebirthsDucks,
    Tabs.RebirthsTurtles,
    Tabs.RebirthsCanines,
    Tabs.RebirthsFelines,
];

interface IGetTypesItems {
    isCurrentUserPage: boolean;
    items: { [key: number]: Array<Record<string, unknown>> };
    t: TFunction;
}

type TGetTypesItems = Array<{
    slug: number;
    title: string;
}>;

export const getTypesItems = ({ isCurrentUserPage, items, t }: IGetTypesItems): TGetTypesItems => {
    const tabs: TGetTypesItems = [];

    if (!isCurrentUserPage) {
        return tabs;
    }

    if (items[Tabs.AllDucks].length) {
        tabs.push({
            slug: Tabs.AllDucks,
            title: t('portfolio.tabs.all'),
        });
    }

    if (items[Tabs.BabyDucks].length) {
        tabs.push({
            slug: Tabs.BabyDucks,
            title: t('portfolio.tabs.baby_ducks'),
        });
    }

    if (items[Tabs.Turtles].length) {
        tabs.push({
            slug: Tabs.Turtles,
            title: t('portfolio.tabs.turtles'),
        });
    }
    if (items[Tabs.ShakeIt].length) {
        tabs.push({
            slug: Tabs.ShakeIt,
            title: t('portfolio.tabs.shake_it'),
        });
    }
    if (items[Tabs.Mutants].length) {
        tabs.push({
            slug: Tabs.Mutants,
            title: t('portfolio.tabs.mutant'),
        });
    }
    if (items[Tabs.Canines].length) {
        tabs.push({
            slug: Tabs.Canines,
            title: t('portfolio.tabs.canines'),
        });
    }
    if (items[Tabs.Felines].length) {
        tabs.push({
            slug: Tabs.Felines,
            title: t('portfolio.tabs.felines'),
        });
    }
    if (REBIRTH_TABS.some((tab) => items[tab].length > 0)) {
        tabs.push({
            slug: Tabs.Rebirths,
            title: t('portfolio.tabs.rebirths'),
        });
    }
    if (items[Tabs.ShakeIt].length) {
        tabs.push({
            slug: Tabs.ShakeIt,
            title: t('portfolio.tabs.shake_it'),
        });
    }
    if (
        items[Tabs.Artefacts].length ||
        items[Tabs.Mantles].length ||
        items[Tabs.LootBoxes].length ||
        items[Tabs.Suits].length
    ) {
        tabs.push({
            slug: Tabs.Artefacts,
            title: t('portfolio.tabs.artefacts'),
        });
    }

    return tabs;
};

export const DUCK_STATUS_ITEMS = [
    {
        name: String(Tabs.AllDucks),
        title: 'portfolio.tabs.all_status',
    },
    {
        name: String(Tabs.OnFarming),
        title: 'portfolio.tabs.on_farming',
    },
    {
        name: String(Tabs.OnVeggFarming),
        title: 'portfolio.tabs.on_vegg_farming',
    },
    {
        name: String(Tabs.InWars),
        title: 'portfolio.tabs.ducks_in_wars',
    },
    {
        name: String(Tabs.OnSale),
        title: 'portfolio.tabs.on_sale',
    },
    {
        name: String(Tabs.InGames),
        title: 'portfolio.tabs.in_games',
    },
    {
        name: String(Tabs.CanBreed),
        title: 'portfolio.tabs.can_breed',
    },
    {
        name: String(Tabs.DucksIdle),
        title: 'portfolio.tabs.idle',
    },
];

export const TURTLE_STATUS_ITEMS = [
    {
        name: String(Tabs.Turtles),
        title: 'portfolio.tabs.all_status',
    },
    {
        name: String(Tabs.TurtlesOnFarming),
        title: 'portfolio.tabs.on_farming',
    },
    {
        name: String(Tabs.TurtlesIdle),
        title: 'portfolio.tabs.idle',
    },
    {
        name: String(Tabs.TurtlesCanBreed),
        title: 'portfolio.tabs.can_breed',
    },
    {
        name: String(Tabs.TurtlesOnSale),
        title: 'portfolio.tabs.turtle_on_sale',
    },
];

export const DUCKLING_STATUS_ITEMS = [
    {
        name: String(Tabs.BabyDucks),
        title: 'portfolio.tabs.all_ducklings',
    },
    {
        name: String(Tabs.GenesisDuckling),
        title: 'portfolio.tabs.genesis_ducklings',
    },
    {
        name: String(Tabs.BredDucklings),
        title: 'portfolio.tabs.non_genesis_ducklings',
    },
];
export const MUTANT_STATUS_ITEMS = [
    {
        name: String(Tabs.Mutants),
        title: 'portfolio.tabs.mutant',
    },
    {
        name: String(Tabs.MutantsOnFarming),
        title: 'portfolio.tabs.on_farming',
    },
    {
        name: String(Tabs.MutantsOnSale),
        title: 'portfolio.tabs.on_sale',
    },
    {
        name: String(Tabs.MutantsIdle),
        title: 'portfolio.tabs.idle',
    },
];

export const CANINE_STATUS_ITEMS = [
    {
        name: String(Tabs.Canines),
        title: 'portfolio.tabs.all_status',
    },
    {
        name: String(Tabs.CaninesOnFarming),
        title: 'portfolio.tabs.on_farming',
    },
    {
        name: String(Tabs.CaninesIdle),
        title: 'portfolio.tabs.idle',
    },
    {
        name: String(Tabs.CaninesCanBreed),
        title: 'portfolio.tabs.can_breed',
    },
    {
        name: String(Tabs.CaninesOnSale),
        title: 'portfolio.tabs.animal_on_sale',
    },
];

export const FELINES_STATUS_ITEMS = [
    {
        name: String(Tabs.Felines),
        title: 'portfolio.tabs.all_status',
    },
    {
        name: String(Tabs.FelinesOnFarming),
        title: 'portfolio.tabs.on_farming',
    },
    {
        name: String(Tabs.FelinesIdle),
        title: 'portfolio.tabs.idle',
    },
    {
        name: String(Tabs.FelinesCanBreed),
        title: 'portfolio.tabs.can_breed',
    },
    {
        name: String(Tabs.FelinesOnSale),
        title: 'portfolio.tabs.animal_on_sale',
    },
];

export const REBIRTHS_ANIMAL_GATES = [
    {
        name: String(Tabs.Rebirths),
        title: 'common.all',
    },
    {
        name: String(Tabs.RebirthsDucks),
        title: 'animals.ducks',
    },
    {
        name: String(Tabs.RebirthsTurtles),
        title: 'animals.turtles',
    },
    {
        name: String(Tabs.RebirthsCanines),
        title: 'animals.canines',
    },
    {
        name: String(Tabs.RebirthsFelines),
        title: 'animals.felines',
    },
];

export const getSortItems = ({ t }: { t: TFunction }): Array<{ name: string; title: string }> => {
    const { color, eggProduction, generation, genes, hatchDate, name, rarity } = getOrderByTypes(t);

    return [
        {
            name: rarity,
            title: t(rarity),
        },
        {
            name: eggProduction,
            title: t(eggProduction),
        },
        {
            name,
            title: t(name),
        },
        {
            name: genes,
            title: t(genes),
        },
        {
            name: generation,
            title: t(generation),
        },
        {
            name: color,
            title: t(color),
        },
        {
            name: hatchDate,
            title: t(hatchDate),
        },
    ];
};

export const getSortItemsTurtles = ({ t }: { t: TFunction }): Array<{ name: string; title: string }> => {
    const { color, generation, genes, hatchDate, name, farmPower } = getOrderByTypes(t);

    return [
        {
            name,
            title: t(name),
        },
        {
            name: genes,
            title: t(genes),
        },
        {
            name: generation,
            title: t(generation),
        },
        {
            name: color,
            title: t(color),
        },
        {
            name: hatchDate,
            title: t(hatchDate),
        },
        {
            name: farmPower,
            title: t(farmPower),
        },
    ];
};

export const getSortItemsMutants = ({ t }: { t: TFunction }): Array<{ name: string; title: string }> => {
    const { color, generation, genes, hatchDate, name, farmPower } = getOrderByTypes(t);
    return [
        {
            name,
            title: t(name),
        },
        {
            name: genes,
            title: t(genes),
        },
        {
            name: generation,
            title: t(generation),
        },
        {
            name: color,
            title: t(color),
        },
        {
            name: hatchDate,
            title: t(hatchDate),
        },
        {
            name: farmPower,
            title: t(farmPower),
        },
    ];
};

export const getSortItemsAnimal = ({ t }: { t: TFunction }): Array<{ name: string; title: string }> => {
    const { color, generation, genes, hatchDate, name, rarity } = getOrderByTypes(t);
    return [
        {
            name,
            title: t(name),
        },
        {
            name: genes,
            title: t(genes),
        },
        {
            name: generation,
            title: t(generation),
        },
        {
            name: color,
            title: t(color),
        },
        {
            name: hatchDate,
            title: t(hatchDate),
        },
        { name: rarity, title: t(rarity) },
    ];
};
