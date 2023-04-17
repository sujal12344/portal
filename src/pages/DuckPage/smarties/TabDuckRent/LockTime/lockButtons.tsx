import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

export default [
    {
        id: 30,
        text: (
            <Trans key="30" i18nKey="duckpage.rent_tab.lock_time.30_days" components={{ span: <Text /> }} />
        ) as JSX.Element,
        checked: true,
    },
    {
        id: 90,
        text: (
            <Trans key="90" i18nKey="duckpage.rent_tab.lock_time.90_days" components={{ span: <Text /> }} />
        ) as JSX.Element,
        checked: false,
    },
    {
        id: 180,
        text: (
            <Trans key="180" i18nKey="duckpage.rent_tab.lock_time.180_days" components={{ span: <Text /> }} />
        ) as JSX.Element,
        checked: false,
    },
    {
        id: 360,
        text: (
            <Trans key="360" i18nKey="duckpage.rent_tab.lock_time.360_days" components={{ span: <Text /> }} />
        ) as JSX.Element,
        checked: false,
    },
];
