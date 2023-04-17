import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

const RULES = [
    <Trans key="1" i18nKey="duckpage.wars_tab.rules.text_1" components={{ span: <Text color="yellow" /> }} />,
    <Trans key="2" i18nKey="duckpage.wars_tab.rules.text_2" />,
    <Trans
        key="3"
        i18nKey="duckpage.wars_tab.rules.text_3"
        components={{ pink: <Text as="span" color="pink" />, orange: <Text color="orange" /> }}
    />,
    <Trans key="4" i18nKey="duckpage.wars_tab.rules.text_4" components={{ span: <Text color="green" /> }} />,
    <Trans key="5" i18nKey="duckpage.wars_tab.rules.text_5" components={{ span: <Text color="grayWhite" /> }} />,
    <Trans key="6" i18nKey="duckpage.wars_tab.rules.text_6" />,
    <Trans key="7" i18nKey="duckpage.wars_tab.rules.text_7" />,
    <Trans key="8" i18nKey="duckpage.wars_tab.rules.text_8" components={{ span: <Text color="lightBlue" /> }} />,
];

export default RULES;
