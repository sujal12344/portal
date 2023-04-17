import { FC } from 'react';
import { Trans } from 'react-i18next';

import ROUTES from '$/constants/routes';
import staticsService from '$/services/statics';
import Text from '$/components/common/Text';
import { CardsContainer, MetaverseCard } from '$/components/Cards';

import st from './Metaverse.module.scss';

const warsImg = staticsService.get('PLAY_AND_EARN', 'WARS');
const metaraceImg = staticsService.get('PLAY_AND_EARN', 'METARACE');
const huntImg = staticsService.get('PLAY_AND_EARN', 'HUNT');
const waveslandsImg = staticsService.get('PLAY_AND_EARN', 'WAVESLANDS');
const ducklinzationImg = staticsService.get('PLAY_AND_EARN', 'DUCKLIZATION');
const roundsImg = staticsService.get('PLAY_AND_EARN', 'ROUNDS');

const Metaverse: FC = () => (
    <>
        <CardsContainer className={st.cards}>
            <div className={st.cardsWrapper}>
                <MetaverseCard
                    id="metaverse.cards.wars"
                    img={warsImg}
                    className={st.card}
                    url={ROUTES.FIGHT}
                    buttonType="play"
                />
                <MetaverseCard
                    id="metaverse.cards.metarace"
                    img={metaraceImg}
                    className={st.card}
                    url={ROUTES.METARACE}
                    buttonType="play"
                    external
                />
                <MetaverseCard
                    id="metaverse.cards.duck_hunt"
                    img={huntImg}
                    className={st.card}
                    url={ROUTES.HUNT}
                    buttonType="play"
                />
                <MetaverseCard
                    id="metaverse.cards.waveslands"
                    img={waveslandsImg}
                    className={st.card}
                    url="https://waveslands.com"
                    buttonType="play"
                    external
                />
                <MetaverseCard
                    id="metaverse.cards.ducklization"
                    img={ducklinzationImg}
                    className={st.card}
                    url="https://ducklization.com"
                    buttonType="learn"
                    external
                />
                <MetaverseCard
                    id="metaverse.cards.rounds"
                    img={roundsImg}
                    className={st.card}
                    url="https://t.me/wavesducksrounds"
                    buttonType="learn"
                    external
                />
            </div>
        </CardsContainer>

        <Text transparent as="p" color="white" align="center" className={st.message}>
            <Trans i18nKey="metaverse.message" />
        </Text>
    </>
);

export default Metaverse;
