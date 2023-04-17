import cn from 'classnames';

import Title from '$/components/common/Title';
import Text from '$/components/common/Text';
import ExternalLink from '$/components/common/ExternalLink';
import { ROUTES } from '$/constants';
import { useCommonCollectiveFarms } from '$/hooks/farms';

import Breeding from './Breeding';
import { useInGameNumberData } from './hooks';
import commonSt from '../../LandingQrHunt.module.scss';
import st from './WavesDucks.module.scss';

const formatNumber = (number: number) => {
    const floored = Math.floor(number);

    if (number > 1e6) {
        return `${Math.floor(floored / 1e6)}m`;
    }

    if (number > 1e3) {
        return `${Math.floor(floored / 1e3)}k`;
    }

    return floored;
};

const WavesDucks = (): JSX.Element => {
    const inGameData = useInGameNumberData();
    const { farms } = useCommonCollectiveFarms();

    const maxAPY = farms.reduce((acc, { farmApy }) => (farmApy ? Math.max(acc, farmApy) : acc), 0);

    return (
        <section className={cn(commonSt.section, st.section)}>
            <div className={st.mainPart}>
                <Title className={cn(commonSt.title, st.title)}>What is Waves Ducks?</Title>

                <Breeding />

                <Text as="p" className={st.text}>
                    Meme-based NFT collection granting you access to unique experiences. Each duck is a collectible, a
                    source of rewards, and a mighty character in Waves Ducks Metaverse. Duck’s genes determine its
                    rarity, finance power, and abilities within the Metaverse’s worlds.
                </Text>

                <ExternalLink className={st.link} href={ROUTES.HOME}>
                    Learn more
                </ExternalLink>
            </div>

            <ul>
                <li className={st.property}>
                    <p className={st.propTitle}>Total sales volume</p>

                    <p className={st.propValue}>${formatNumber(40_000_000)}</p>
                </li>

                <li className={st.property}>
                    <p className={st.propTitle}>Total number of players</p>

                    <p className={st.propValue}>{formatNumber(parseInt(inGameData?.playersCount ?? '0', 10))}</p>
                </li>

                <li className={st.property}>
                    <p className={st.propTitle}>Current APY up to</p>

                    <p className={st.propValue}>{Math.floor(maxAPY)}%</p>
                </li>

                <li className={st.property}>
                    <p className={st.propTitle}>The most expensive duck</p>

                    <p className={st.propValue}>${formatNumber(245440)}</p>

                    <Text transparent as="p" className={st.propSubtitle}>
                        12500 Waves
                    </Text>
                </li>
            </ul>
        </section>
    );
};

export default WavesDucks;
