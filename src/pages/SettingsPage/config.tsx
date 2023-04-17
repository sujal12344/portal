import React, { ReactNode, SyntheticEvent } from 'react';
import { Trans } from 'react-i18next';

import { AVAILABLE_LANGUAGES } from '$/constants/lang';
import Button from '$/components/common/Button';
import Dropdown from '$/components/Dropdown';

import st from './SettingsPage.module.scss';

const getLanguagesItems = Object.entries(AVAILABLE_LANGUAGES).map(([tag, { name, flag }]) => ({
    name: tag,
    title: `${flag} ${name}`,
}));

type TGetSettingsItems = {
    i18nKey: string;
    component: ReactNode;
};

interface IGetSettingsItems {
    address: string;
    selectedLanguage: string;
    handleChangeLanguage: (event: SyntheticEvent<HTMLButtonElement>) => void;
}

const getSettingsItems = (data: IGetSettingsItems): TGetSettingsItems[] => {
    const { address, selectedLanguage, handleChangeLanguage } = data;

    return [
        {
            i18nKey: 'settings.address',
            component: address,
        },
        {
            i18nKey: 'settings.language',
            component: (
                <Dropdown
                    className={st.langControl}
                    current={selectedLanguage}
                    items={getLanguagesItems}
                    optionsClassName={st.langOptions}
                    onClick={handleChangeLanguage}
                />
            ),
        },
        {
            i18nKey: 'settings.other',
            component: (
                <Button external size="small" href="https://waves.exchange/" className={st.btn}>
                    <Trans i18nKey="settings.btn" />
                </Button>
            ),
        },
    ];
};

export default getSettingsItems;
