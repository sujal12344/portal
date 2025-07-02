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

export const getItems = (t: TFunction, eggProduction: string): Item[] => [
    {
        imgSrc: farmingImg,
        title: t('duck_empire.items.farming.title'),
        yellow: t('duck_empire.items.farming.yellow', { eggProduction }),
        text: t('duck_empire.items.farming.text'),
    },
    {
        imgSrc: metaverseImg,
        title: t('duck_empire.items.metaverse.title'),
        yellow: t('duck_empire.items.metaverse.yellow'),
        text: t('duck_empire.items.metaverse.text'),
    },
    {
        imgSrc: breedImg,
        title: t('duck_empire.items.breed.title'),
        yellow: t('duck_empire.items.breed.yellow'),
        text: t('duck_empire.items.breed.text'),
    },
];
