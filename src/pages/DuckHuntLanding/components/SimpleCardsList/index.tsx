import { useMemo } from 'react';

import { CURRENT_GENESIS } from '$shared/constants';
import { getRandomElement } from '$shared/utils';

import ducksService from '$/services/api/ducks';

import flyingSpices from '../../assets/slider/flying_spices.svg';
import Card from './Card';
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
            <LocalLegendCard genotype="WWWBENJA" />
            {/* <LocalLegendCard genotype="WWWQUEEN" />
            <LocalLegendCard genotype="WWWWDALI" />
            <LocalLegendCard genotype="WWWWALBE" />
            <LocalLegendCard genotype="WWWHAYAO" />
            <LocalLegendCard genotype="WWWWPUSH" />
            <LocalLegendCard genotype="WWWWPACM" />
            <LocalLegendCard genotype="WWWWLEEJ" /> */}
            <Card className={st.cardRed} i18nKey="unique">
                <video className={st.cardImg} src="/static/duck/zoe.mp4" muted autoPlay loop />
            </Card>
            <Card className={st.cardBlue} i18nKey="genesis">
                <img className={st.cardDuckImg} src={genesisImg} alt="Duck NFT" />
            </Card>
            {/* <LocalLegendCard genotype="WWWWDALI" /> */}
            {/* <LocalLegendCard genotype="WWWWMANI" /> */}

            <Card className={st.cardDark} i18nKey="earn">
                <img className={st.cardImg} src={flyingSpices} alt="APY up to 300%" />
            </Card>
        </div>
    );
};

export default SimpleCardsList;
