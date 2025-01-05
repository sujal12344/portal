import { QR_HUNT_EVENT } from '$shared/enums';

import ducksService from '$/services/api/ducks';

type Item = {
    value: number;
    title: string | JSX.Element;
    text: string;
    yellow: string;
    cards: Array<{ imgSrc?: string; title?: string }>;
    type: 'jackpot' | 'breedable' | 'nonBreedable';
};

// eslint-disable-next-line import/prefer-default-export
export const data: Record<QR_HUNT_EVENT, Item[]> = {
    [QR_HUNT_EVENT.PERMISSIONLESS]: [
        {
            value: 5,
            title: (
                <>
                    100% Rare
                    <br />
                    Jackpot Ducks
                </>
            ),
            text: 'currently worth',
            yellow: '~$5000',
            cards: [
                { imgSrc: ducksService.getImageByGenotype('WWWWTECH'), title: 'Tech Guy' },
                { imgSrc: ducksService.getImageByGenotype('WWFIRGRL'), title: 'Fire Girl' },
                { imgSrc: ducksService.getImageByGenotype('WWWDHEAT'), title: 'Duck Heat' },
                { imgSrc: ducksService.getImageByGenotype('WWWWVIBE'), title: 'Miami Vibe' },
                { imgSrc: ducksService.getImageByGenotype('WWDUKSBY'), title: 'Ducksby' },
            ],
            type: 'jackpot',
        },
        {
            value: 100,
            title: 'Breedable Ducks',
            text: 'currently worth',
            yellow: '~$1000',
            cards: [
                { imgSrc: ducksService.getImageByGenotype('KKKKKKKK'), title: 'Drama Queen' },
                { imgSrc: ducksService.getImageByGenotype('LLLLLLLL'), title: 'Ō Sensei' },
                { imgSrc: ducksService.getImageByGenotype('MMMMMMMM'), title: 'Cough Duck' },
                { imgSrc: ducksService.getImageByGenotype('IIIIIIII'), title: 'Druk' },
            ],
            type: 'breedable',
        },
        {
            value: 395,
            title: 'Non-breedable Ducks',
            text: 'currently worth',
            yellow: '~$50',
            cards: [
                { imgSrc: ducksService.getImageByGenotype('CCACAACC') },
                { imgSrc: ducksService.getImageByGenotype('FKEEFFFE') },
                { imgSrc: ducksService.getImageByGenotype('AKHGAFAA') },
                { imgSrc: ducksService.getImageByGenotype('CBDDKCDG') },
                { imgSrc: ducksService.getImageByGenotype('DEAEHHBB') },
                { title: '+390 more' },
            ],
            type: 'nonBreedable',
        },
    ],
    [QR_HUNT_EVENT.CONSENSUS]: [
        {
            value: 5,
            title: (
                <>
                    100% Rare
                    <br />
                    Jackpot Ducks
                </>
            ),
            text: 'currently worth',
            yellow: '~$5000',
            cards: [
                { imgSrc: ducksService.getImageByGenotype('WWGSIRER'), title: 'Emin Gün Sirer' },
                { imgSrc: ducksService.getImageByGenotype('WWYAKVNK'), title: 'Anatoly Yakovenko' },
                { imgSrc: ducksService.getImageByGenotype('WWWWZHAO'), title: 'Changpeng Zhao' },
                { imgSrc: ducksService.getImageByGenotype('WWNAILWA'), title: 'Sandeep Nailwal' },
                { imgSrc: ducksService.getImageByGenotype('WWBUTERN'), title: 'Vitalik Buterin' },
            ],
            type: 'jackpot',
        },
    ],
    [QR_HUNT_EVENT.NFT_NYC]: [],
};
