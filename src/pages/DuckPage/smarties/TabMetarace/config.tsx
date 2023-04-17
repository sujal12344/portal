import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

export const GUIDE_TEXT = [
    <Trans key="1" i18nKey="duckpage.metarace_tab.rules.text_1" />,
    <Trans key="2" i18nKey="duckpage.metarace_tab.rules.text_2" />,
    <Trans key="3" i18nKey="duckpage.metarace_tab.rules.text_3" components={{ span: <Text color="purpleRose" /> }} />,
    <Trans key="4" i18nKey="duckpage.metarace_tab.rules.text_4" components={{ span: <Text color="lightBlue" /> }} />,
    <Trans key="5" i18nKey="duckpage.metarace_tab.rules.text_5" components={{ span: <Text color="green" /> }} />,
    <Trans key="6" i18nKey="duckpage.metarace_tab.rules.text_6" components={{ span: <Text color="magenta" /> }} />,
];

export const EXTERNAL_LINKS = [
    {
        slug: 'guide_link',
        textKey: 'duckpage.full_guide_link',
    },
    {
        slug: 'knowledge_link',
        textKey: 'duckpage.metarace_tab.rules.knowledge_base',
    },
    {
        slug: 'community_link',
        textKey: 'duckpage.metarace_tab.rules.community_chat',
    },
];
