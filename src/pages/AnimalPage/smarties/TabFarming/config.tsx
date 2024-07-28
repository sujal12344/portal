import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './TabFarming.module.scss';

const GUIDE_TEXT = (animal: string, dockingPrice: number, duckingPriceWithCuppon: number): JSX.Element[] => [
    <Trans
        key="1"
        i18nKey={`${animal}_page.farming_tab.rules.text_1`}
        values={{ dockingValue: dockingPrice, vEggsValue: duckingPriceWithCuppon }}
        components={{ span: <Text color="lightBlue" /> }}
    />,
    <Trans
        key="2"
        i18nKey={`${animal}_page.farming_tab.rules.text_2`}
        components={{ span: <Text className={st.khakiText} /> }}
    />,
    <Trans
        key="3"
        i18nKey={`${animal}_page.farming_tab.rules.text_3`}
        components={{ span: <Text color="yellow" /> }}
    />,
    <Trans
        key="4"
        i18nKey={`${animal}_page.farming_tab.rules.text_4`}
        components={{ span: <Text color="magenta" /> }}
    />,
    <Trans
        key="5"
        i18nKey={`${animal}_page.farming_tab.rules.text_5`}
        components={{ span: <Text color="yellow" /> }}
    />,
];

export default GUIDE_TEXT;
