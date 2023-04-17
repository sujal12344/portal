import { ReactElement } from 'react';

import { ROUTES } from '$/constants';

import videoImg from './assets/video.png';
import st from './HowToUse.module.scss';

const METARACE_VIDEO_LINK = 'https://dl.dropboxusercontent.com/s/l90kavu11pan0ze/MetaRace_by_fireheadz_v11_ido.mov';

type TData = {
    id: string;
    title: string;
    text: ReactElement;
    className: string;
    link: string;
    video?: {
        imgSrc: string;
        link: string;
    };
};

const data: TData[] = [
    {
        id: 'farm',
        title: 'Farm',
        text: (
            <>
                Use your ducks as a startup capital for the duck empire. Learn the intricacies of the economy,{' '}
                <span className={st.pink}>acquire, evolve and monetize</span> ducks using various strategies.
            </>
        ),
        className: st.pink,
        link: ROUTES.GUIDE,
    },
    {
        id: 'play',
        title: 'Play',
        text: (
            <>
                Ducks give access to a growing metaverse of different games. Play using your duck in multiple
                play-to-earn modes, such as <span className={st.yellow}>Duckwars</span>,{' '}
                <span className={st.yellow}>Duckcraft</span> or <span className={st.yellow}>Metarace</span>.
            </>
        ),
        className: st.yellow,
        link: ROUTES.PLAY_AND_EARN_MODAL,
        video: {
            link: METARACE_VIDEO_LINK,
            imgSrc: videoImg,
        },
    },
    {
        id: 'collect',
        title: 'Collect',
        text: (
            <>
                Each duck will only become <span className={st.cyan}>more valuable over time</span>, do not miss the
                chance to lay the foundation for your collection.
            </>
        ),
        className: st.cyan,
        link: ROUTES.MARKETPLACE_OFFERS,
    },
];

export default data;
