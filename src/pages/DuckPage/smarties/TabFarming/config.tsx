import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './TabFarming.module.scss';

const GUIDE_TEXT = [
    <Trans
        ns="AnimalPage"
        key="1"
        i18nKey="farming_tab.rules.duck.text_1"
        components={{ span: <Text color="lightBlue" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="2"
        i18nKey="farming_tab.rules.duck.text_2"
        components={{ span: <Text className={st.khakiText} /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="3"
        i18nKey="farming_tab.rules.duck.text_3"
        components={{ span: <Text color="yellow" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="4"
        i18nKey="farming_tab.rules.duck.text_4"
        components={{ span: <Text color="magenta" /> }}
    />,
    <Trans ns="AnimalPage" key="5" i18nKey="farming_tab.rules.duck.text_5" components={{ span: <Text /> }} />,
];

export default GUIDE_TEXT;
