import Duck00 from './assets/0-0.svg';
import Duck10 from './assets/1-0.svg';
import Duck11 from './assets/1-1.svg';
import Duck20 from './assets/2-0.svg';
import Duck21 from './assets/2-1.svg';
import Duck22 from './assets/2-2.svg';
import Duck30 from './assets/3-0.svg';
import Duck31 from './assets/3-1.svg';
import Duck32 from './assets/3-2.svg';
import Duck33 from './assets/3-3.svg';
import Duck40 from './assets/4-0.svg';
import Duck41 from './assets/4-1.svg';
import Duck42 from './assets/4-2.svg';
import Duck43 from './assets/4-3.svg';
import Duck44 from './assets/4-4.svg';

type Item = {
    imgSrc: string;
    width: string;
    isMain?: boolean;
};

type DucksConfig = Record<
    string,
    {
        id: string;
        bottom: string;
        height: string;
        contentWidth: string;
        threshold: number;
        items: Item[];
    }
>;

export const ducks: DucksConfig = {
    level0: {
        id: 'level0',
        height: '23%',
        contentWidth: '6.4%',
        bottom: '74.4%',
        threshold: 0.45,
        items: [{ imgSrc: Duck00, width: '100%' }],
    },
    level1: {
        id: 'level1',
        height: '30%',
        contentWidth: '20%',
        bottom: '59.3%',
        threshold: 0.4,
        items: [
            { imgSrc: Duck10, width: '36%' },
            { imgSrc: Duck11, width: '36%' },
        ],
    },
    level2: {
        id: 'level2',
        height: '33%',
        contentWidth: '40%',
        bottom: '49%',
        threshold: 0.35,
        items: [
            { imgSrc: Duck20, width: '20%' },
            { imgSrc: Duck21, width: '23%' },
            { imgSrc: Duck22, width: '26%' },
        ],
    },
    level3: {
        id: 'level3',
        height: '40%',
        contentWidth: '60%',
        bottom: '28.4%',
        threshold: 0.3,
        items: [
            { imgSrc: Duck30, width: '17.36%' },
            { imgSrc: Duck31, width: '17.36%' },
            { imgSrc: Duck32, width: '17.36%' },
            { imgSrc: Duck33, width: '17.36%' },
        ],
    },
    level4: {
        id: 'level4',
        height: '48%',
        contentWidth: '80%',
        bottom: '9.3%',
        threshold: 0.25,
        items: [
            { imgSrc: Duck40, width: '16.32%' },
            { imgSrc: Duck41, width: '20%' },
            { imgSrc: Duck42, isMain: true, width: '16.32%' },
            { imgSrc: Duck43, width: '20%' },
            { imgSrc: Duck44, width: '16.32%' },
        ],
    },
};

export const mobileDucks: DucksConfig = {
    level0: {
        id: 'level0',
        height: '23%',
        contentWidth: '15%',
        bottom: '74.4%',
        threshold: 0.45,
        items: [{ imgSrc: Duck00, width: '100%' }],
    },
    level1: {
        id: 'level1',
        height: '19.5%',
        contentWidth: '32%',
        bottom: '65%',
        threshold: 0.4,
        items: [
            { imgSrc: Duck10, width: '42%' },
            { imgSrc: Duck11, width: '42%' },
        ],
    },
    level2: {
        id: 'level2',
        height: '25%',
        contentWidth: '60%',
        bottom: '48%',
        threshold: 0.35,
        items: [
            { imgSrc: Duck20, width: '25%' },
            { imgSrc: Duck21, width: '28%' },
            { imgSrc: Duck22, width: '31%' },
        ],
    },
    level3: {
        id: 'level3',
        height: '36%',
        contentWidth: '92%',
        bottom: '20%',
        threshold: 0.3,
        items: [
            { imgSrc: Duck30, width: '25%' },
            { imgSrc: Duck31, width: '25%' },
            { imgSrc: Duck32, width: '25%' },
            { imgSrc: Duck33, width: '25%' },
        ],
    },
    level4: {
        id: 'level4',
        height: '32%',
        contentWidth: '80%',
        bottom: '6%',
        threshold: 0.25,
        items: [
            // { imgSrc: Duck40, width: '16.32%' },
            { imgSrc: Duck41, width: '32%' },
            { imgSrc: Duck42, isMain: true, width: '28%' },
            { imgSrc: Duck43, width: '32%' },
            // { imgSrc: Duck44, width: '16.32%' },
        ],
    },
};
