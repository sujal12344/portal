import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './TabVeggFarming.module.scss';

const GUIDE_TEXT = [
    <Trans
        ns="AnimalPage"
        key="1"
        i18nKey="vegg_farming_tab.rules.text_1"
        components={{ span: <Text color="lightBlue" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="2"
        i18nKey="vegg_farming_tab.rules.text_2"
        components={{ span: <Text className={st.khakiText} /> }}
    />,
    <Trans ns="AnimalPage" key="3" i18nKey="vegg_farming_tab.rules.text_3" components={{ span: <Text /> }} />,
    <Trans
        ns="AnimalPage"
        key="4"
        i18nKey="vegg_farming_tab.rules.text_4"
        components={{ span: <Text color="magenta" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="5"
        i18nKey="vegg_farming_tab.rules.text_5"
        components={{ span: <Text color="yellow" /> }}
    />,
];

export default GUIDE_TEXT;
