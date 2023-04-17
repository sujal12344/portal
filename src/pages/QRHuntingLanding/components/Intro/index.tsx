import { useMemo } from 'react';
import cn from 'classnames';
import { useRecoilValue } from 'recoil';

import Title from '$/components/common/Title';
import Text from '$/components/common/Text';
import useWindowSize from '$/hooks/useWindowSize';

import { useQrHuntContext } from '../../QrHuntContext';
import { useIsFinished } from '../../hooks';
import { collectAtom } from '../../state/participants';
import commonSt from '../../LandingQrHunt.module.scss';
import duckImg from './assets/duck.svg';
import confettiImg from './assets/confetti.svg';
import confettiTabletImg from './assets/confetti-tablet.svg';
import st from './Intro.module.scss';

const getImage = (foundNewQrCode, isMobile) => {
    if (foundNewQrCode && isMobile) {
        return confettiImg;
    }

    if (foundNewQrCode && !isMobile) {
        return confettiTabletImg;
    }

    return duckImg;
};

const IntroTitle = ({ isFoundNewQrCode = false }: { isFoundNewQrCode: boolean }): JSX.Element => {
    const isFinished = useIsFinished();
    const count = useRecoilValue(collectAtom);
    const { maxQrAmount } = useQrHuntContext();
    const areAllCollected = useMemo(() => count >= maxQrAmount, [maxQrAmount, count]);

    if (isFinished) {
        return (
            <>
                <Title className={cn(commonSt.title, st.title)}>The raffle is finished</Title>
                <Text as="p" className={st.subtitle}>
                    Sign up to see results
                </Text>
            </>
        );
    }
    if (areAllCollected) {
        return <Title className={cn(commonSt.title, st.title)}>You`ve collected `em all!</Title>;
    }
    if (isFoundNewQrCode) {
        return (
            <Title className={cn(commonSt.title, st.title)}>
                One more down...
                <br />
                {maxQrAmount - count} to go!
            </Title>
        );
    }

    return <Title className={cn(commonSt.title, st.title)}>You`re on the duck`s trail</Title>;
};

interface Props {
    isFoundNewQrCode?: boolean;
}

const Intro = ({ isFoundNewQrCode = false }: Props): JSX.Element => {
    const { width } = useWindowSize();
    const isMobile = width < 768;

    return (
        <section className={cn(commonSt.section, st.section)}>
            <IntroTitle isFoundNewQrCode={isFoundNewQrCode} />

            <img src={getImage(isFoundNewQrCode, isMobile)} alt="" />

            <ol className={st.list}>
                <li className={st.item}>
                    <span className={commonSt.yellow}>There’re ducks hidden all over the place.</span> Your mission, is
                    to hunt them all down!
                </li>
                <li className={st.item}>
                    <span className={commonSt.yellow}>Scan every QR-code you find</span>, each code gets you 1 entry
                    into the Raffle.
                </li>
                <li className={st.item}>
                    <span className={commonSt.yellow}>Win 1 of precious Waves Ducks NFTs!</span> The more entries you
                    get the greater your chances.
                </li>
            </ol>
        </section>
    );
};

export default Intro;
