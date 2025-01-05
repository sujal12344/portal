import { TFunction } from 'react-i18next';

import breedImg from './assets/breed.svg';
import farmingImg from './assets/farming.svg';
import metaverseImg from './assets/metaverse.svg';

type Item = {
    imgSrc: string;
    title: string;
    yellow: string;
    text: string;
};

// eslint-disable-next-line import/prefer-default-export
export const getItems = (t: TFunction, eggProduction: string): Item[] => [
    {
        imgSrc: farmingImg,
        title: t('landing_main.duck_empire.items.farming.title'),
        yellow: t('landing_main.duck_empire.items.farming.yellow', { eggProduction }),
        text: t('landing_main.duck_empire.items.farming.text'),
    },
    {
        imgSrc: metaverseImg,
        title: t('landing_main.duck_empire.items.metaverse.title'),
        yellow: t('landing_main.duck_empire.items.metaverse.yellow'),
        text: t('landing_main.duck_empire.items.metaverse.text'),
    },
    {
        imgSrc: breedImg,
        title: t('landing_main.duck_empire.items.breed.title'),
        yellow: t('landing_main.duck_empire.items.breed.yellow'),
        text: t('landing_main.duck_empire.items.breed.text'),
    },
];
