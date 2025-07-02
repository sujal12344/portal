import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

const RULES = [
    <Trans
        ns={'AnimalPage'}
        key="1"
        i18nKey="hunt_tab.rules.text_1"
        components={{ span: <Text color="lightBlue" /> }}
    />,
    <Trans ns={'AnimalPage'} key="2" i18nKey="hunt_tab.rules.text_2" components={{ span: <Text color="orange" /> }} />,
    <Trans ns={'AnimalPage'} key="3" i18nKey="hunt_tab.rules.text_3" components={{ span: <Text color="green" /> }} />,
    <Trans ns={'AnimalPage'} key="4" i18nKey="hunt_tab.rules.text_4" components={{ span: <Text color="magenta" /> }} />,
];

export default RULES;
