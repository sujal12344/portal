import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

const GUIDE_TEXT = (animal: string, dockingPrice: number): JSX.Element[] => [
    <Trans
        key="1"
        ns="AnimalPage"
        i18nKey={`farming_tab.rules.${animal}.text_1`}
        values={{ dockingValue: dockingPrice }}
        components={{ span: <Text color="lightBlue" /> }}
    />,
    <Trans
        key="2"
        ns="AnimalPage"
        i18nKey={`farming_tab.rules.${animal}.text_2`}
        components={{ span: <Text color="white" /> }}
    />,
    <Trans
        key="3"
        ns="AnimalPage"
        i18nKey={`farming_tab.rules.${animal}.text_3`}
        components={{ span: <Text color="yellow" /> }}
    />,
    <Trans
        key="4"
        ns="AnimalPage"
        i18nKey={`farming_tab.rules.${animal}.text_4`}
        components={{ span: <Text color="magenta" /> }}
    />,
    <Trans
        key="5"
        ns="AnimalPage"
        i18nKey={`farming_tab.rules.${animal}.text_5`}
        components={{ span: <Text color="yellow" /> }}
    />,
];

export default GUIDE_TEXT;
