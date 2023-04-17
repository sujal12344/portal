import React, { useMemo } from 'react';
import { Route } from 'react-router';

import { CURRENT_GENESIS } from '$shared/constants';
import { getRandomElement } from '$shared/utils';

import { ROUTES } from '$/constants';
import ducksService from '$/services/api/ducks';

import Card from './Card';
import flyingSpices from '../../assets/slider/flying_spices.svg';
import st from './SimpleCardsList.module.scss';

const LocalLegendCard = ({ genotype }: { genotype: string }): JSX.Element => {
    const {
        duckDetails: { name, image },
    } = useMemo(() => ducksService.getDuckParametersFromGenotype(`DUCK-${genotype}-JU`), [genotype]);

    return (
        <Card className={st.cardYellow} i18nKey="local_legend">
            <img className={st.cardDuckImg} src={image} alt={name} />
        </Card>
    );
};

const SimpleCardsList = (): JSX.Element => {
    const genesisImg = useMemo(() => ducksService.getImageByGenotype(getRandomElement(CURRENT_GENESIS)), []);

    return (
        <div className={st.cards}>
            <Card className={st.cardTranslucent} i18nKey="token">
                <img className={st.cardImg} src="/static/img/token/spice.svg" alt="$SPICE" />
            </Card>
            <Route path={ROUTES.HUNT_LANDING_US}>
                <LocalLegendCard genotype="WWWBENJA" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING_UK}>
                <LocalLegendCard genotype="WWWQUEEN" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING_ES}>
                <LocalLegendCard genotype="WWWWDALI" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING_DE}>
                <LocalLegendCard genotype="WWWWALBE" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING_JP}>
                <LocalLegendCard genotype="WWWHAYAO" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING_RU}>
                <LocalLegendCard genotype="WWWWPUSH" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING_PH}>
                <LocalLegendCard genotype="WWWWPACM" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING_KR}>
                <LocalLegendCard genotype="WWWWLEEJ" />
            </Route>
            <Route path={ROUTES.HUNT_LANDING}>
                <Card className={st.cardRed} i18nKey="unique">
                    <video className={st.cardImg} src="/static/duck/zoe.mp4" muted autoPlay loop />
                </Card>
                <Card className={st.cardBlue} i18nKey="genesis">
                    <img className={st.cardDuckImg} src={genesisImg} alt="Duck NFT" />
                </Card>
            </Route>
            <Route path={ROUTES.METAVERSE_DAY}>
                <LocalLegendCard genotype="WWWWDALI" />
                <LocalLegendCard genotype="WWWWMANI" />
            </Route>
            <Card className={st.cardDark} i18nKey="earn">
                <img className={st.cardImg} src={flyingSpices} alt="APY up to 300%" />
            </Card>
        </div>
    );
};

export default SimpleCardsList;
