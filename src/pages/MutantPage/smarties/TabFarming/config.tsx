import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './TabFarming.module.scss';

export const GUIDE_TEXT = [
    <Trans
        ns="AnimalPage"
        key="1"
        i18nKey="farming_tab.rules.mutant.text_1"
        components={{ span: <Text color="lightBlue" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="6"
        i18nKey="farming_tab.rules.mutant.text_7"
        components={{ span: <Text color="red" /> }}
    />,
];

export const INCOME_TEXT = [
    <Trans
        ns="AnimalPage"
        key="1"
        i18nKey="farming_tab.rules.mutant.text_1"
        components={{ span: <Text color="lightBlue" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="2"
        i18nKey="farming_tab.rules.mutant.text_2"
        components={{ span: <Text className={st.khakiText} /> }}
    >
        <a href="https://waves-ducks-1.gitbook.io/guides/farming-how-to-produce-eggs#how-the-farming-is-working">
            <Trans ns="AnimalPage" i18nKey="farming_tab.rules.mutant.link_to_farming" />
        </a>
    </Trans>,
    <Trans
        ns="AnimalPage"
        key="2"
        i18nKey="farming_tab.rules.mutant.text_farm_explanation"
        components={{ span: <Text color="yellow" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="4"
        i18nKey="farming_tab.rules.mutant.text_spice"
        components={{ span: <Text color="yellow" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="5"
        i18nKey="farming_tab.rules.mutant.text_5"
        components={{ span: <Text color="pink" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="6"
        i18nKey="farming_tab.rules.mutant.text_feed_limit"
        components={{ span: <Text color="magenta" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="3a"
        i18nKey="farming_tab.rules.mutant.text_other_assets"
        values={{ value: 5, asset: 'WAVES' }}
        components={{ span: <Text color="blue" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="3b"
        i18nKey="farming_tab.rules.mutant.text_other_assets"
        values={{ value: 5, asset: 'PETE' }}
        components={{ span: <Text color="green" /> }}
    />,
    <Trans
        ns="AnimalPage"
        key="3c"
        i18nKey="farming_tab.rules.mutant.text_other_assets"
        values={{ value: 5, asset: 'PUZZLE' }}
        components={{ span: <Text color="purpleRose" /> }}
    />,
];
