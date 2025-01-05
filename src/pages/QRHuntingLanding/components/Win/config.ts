import { QR_HUNT_WIN_TYPE } from '$shared/enums';

import ducksService from '$/services/api/ducks';

const jackpot = (imgSrc: string, title: string) =>
    ({
        title: 'Jackpot Duck',
        subtitle: '',
        cards: [{ imgSrc, title }],
        type: 'jackpot',
    }) as const;

const breedableData = {
    title: 'One of the Breedable Duck',
    subtitle: '',
    cards: [
        { imgSrc: ducksService.getImageByGenotype('KKKKKKKK'), title: 'Drama Queen' },
        { imgSrc: ducksService.getImageByGenotype('LLLLLLLL'), title: 'Ō Sensei' },
        { imgSrc: ducksService.getImageByGenotype('MMMMMMMM'), title: 'Cough Duck' },
        { imgSrc: ducksService.getImageByGenotype('IIIIIIII'), title: 'Druk' },
    ],
    type: 'breedable',
} as const;

const nonBreedableData = {
    title: 'One of the Non-breedable Duck',
    subtitle: 'It will appear on your account soon',
    cards: [
        { imgSrc: ducksService.getImageByGenotype('CCACAACC') },
        { imgSrc: ducksService.getImageByGenotype('FKEEFFFE') },
        { imgSrc: ducksService.getImageByGenotype('AKHGAFAA') },
        { imgSrc: ducksService.getImageByGenotype('CBDDKCDG') },
        { imgSrc: ducksService.getImageByGenotype('DEAEHHBB') },
    ],
    type: 'nonBreedable',
} as const;

const noneData = {
    title: '',
    subtitle: '',
    cards: [],
    type: '',
} as const;

// eslint-disable-next-line import/prefer-default-export
export const dataMap = {
    [QR_HUNT_WIN_TYPE.WWGSIRER]: jackpot(ducksService.getImageByGenotype('WWGSIRER'), 'Emin Gün Sirer'),
    [QR_HUNT_WIN_TYPE.WWYAKVNK]: jackpot(ducksService.getImageByGenotype('WWYAKVNK'), 'Anatoly Yakovenko'),
    [QR_HUNT_WIN_TYPE.WWWWZHAO]: jackpot(ducksService.getImageByGenotype('WWWWZHAO'), 'Changpeng Zhao'),
    [QR_HUNT_WIN_TYPE.WWNAILWA]: jackpot(ducksService.getImageByGenotype('WWNAILWA'), 'Sandeep Nailwal'),
    [QR_HUNT_WIN_TYPE.WWBUTERN]: jackpot(ducksService.getImageByGenotype('WWBUTERN'), 'Vitalik Buterin'),
    [QR_HUNT_WIN_TYPE.WWWWTECH]: jackpot(ducksService.getImageByGenotype('WWWWTECH'), 'Tech Guy'),
    [QR_HUNT_WIN_TYPE.WWDUKSBY]: jackpot(ducksService.getImageByGenotype('WWFIRGRL'), 'Fire Girl'),
    [QR_HUNT_WIN_TYPE.WWFIRGRL]: jackpot(ducksService.getImageByGenotype('WWWDHEAT'), 'Duck Heat'),
    [QR_HUNT_WIN_TYPE.WWWDHEAT]: jackpot(ducksService.getImageByGenotype('WWWWVIBE'), 'Miami Vibe'),
    [QR_HUNT_WIN_TYPE.WWWWVIBE]: jackpot(ducksService.getImageByGenotype('WWDUKSBY'), 'Ducksby'),
    [QR_HUNT_WIN_TYPE.FERTILE]: breedableData,
    [QR_HUNT_WIN_TYPE.STERILE]: nonBreedableData,
    [QR_HUNT_WIN_TYPE.NONE]: noneData,
};
