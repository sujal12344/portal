import { useMemo, VFC } from 'react';
import { Trans } from 'react-i18next';

import HuntText from '$/components/duck-hunt/HuntText';
import Text from '$/components/common/Text';
import useMarketplaceDucks from '$/hooks/hunt/useMarketplaceDucks';
import HuntDuckOnSale from '$/components/duck-hunt/Marketplace/MarketDucks/HuntDuckOnSale';

import StepDescription from '../../components/StepDescription';
import st from './ThirdStep.module.scss';

const ThirdStep: VFC = () => {
    const { data: ducks = [] } = useMarketplaceDucks();

    const filteredDucks = useMemo(() => ducks.slice(0, 10), [ducks]);

    return (
        <div className={st.container}>
            <StepDescription
                className={st.description}
                number={3}
                title="duck_hunt_landing.third_step.title"
                text="duck_hunt_landing.third_step.description"
            />

            <div className={st.cardsViewport}>
                <div className={st.cardsScroller}>
                    <div className={st.cards}>
                        {filteredDucks.map((duck) => (
                            <HuntDuckOnSale disabled className={st.duck} key={duck.assetId} duck={duck} />
                        ))}
                    </div>
                </div>
            </div>

            <HuntText thin size="h4" className={st.apy}>
                <Trans i18nKey="duck_hunt_landing.third_step.subsection.title" />
            </HuntText>

            <Text as="p" color="yellow" className={st.meta}>
                <Trans i18nKey="duck_hunt_landing.third_step.subsection.description" />
            </Text>
        </div>
    );
};

export default ThirdStep;
