import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import st from './TabFarming.module.scss';

const GUIDE_TEXT = [
    <Trans key="1" i18nKey="mutantpage.farming_tab.rules.text_1" components={{ span: <Text color="lightBlue" /> }} />,
    <Trans
        key="2"
        i18nKey="mutantpage.farming_tab.rules.text_2"
        components={{ span: <Text className={st.khakiText} /> }}
    >
        <a href="https://waves-ducks-1.gitbook.io/guides/farming-how-to-produce-eggs#how-the-farming-is-working">
            link to farming
        </a>
    </Trans>,
    <Trans key="3" i18nKey="mutantpage.farming_tab.rules.text_3" components={{ span: <Text color="yellow" /> }} />,
    <Trans key="4" i18nKey="mutantpage.farming_tab.rules.text_4" components={{ span: <Text color="magenta" /> }} />,
    <Trans key="5" i18nKey="mutantpage.farming_tab.rules.text_5" components={{ span: <Text color="yellow" /> }} />,
    <Trans key="6" i18nKey="mutantpage.farming_tab.rules.text_6" components={{ span: <Text color="magenta" /> }} />,
    <Trans key="6" i18nKey="mutantpage.farming_tab.rules.text_7" components={{ span: <Text color="red" /> }} />,
];

export default GUIDE_TEXT;
