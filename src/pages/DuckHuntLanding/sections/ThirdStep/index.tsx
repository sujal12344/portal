import { useMemo, VFC } from 'react';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';
import HuntDuckOnSale from '$/components/duck-hunt/Marketplace/MarketDucks/HuntDuckOnSale';
import useMarketplaceDucks from '$/hooks/hunt/useMarketplaceDucks';

import StepDescription from '../../components/StepDescription';
import st from './ThirdStep.module.scss';

const ThirdStep: VFC = () => {
    const { data: ducks = [] } = useMarketplaceDucks();
    const { t } = useTranslation('DuckHunt');
    const filteredDucks = useMemo(() => ducks.slice(0, 10), [ducks]);

    return (
        <div className={st.container}>
            <StepDescription
                className={st.description}
                number={3}
                title="third_step.title"
                text="third_step.description"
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
                {t('third_step.subsection.title')}
            </HuntText>

            <Text as="p" color="yellow" className={st.meta}>
                {t('third_step.subsection.description')}
            </Text>
        </div>
    );
};

export default ThirdStep;
