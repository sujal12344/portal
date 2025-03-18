import { i18n as Ti18n } from 'i18next';
import { FC, useEffect, useState } from 'react';
import { Trans, withTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { AVAILABLE_LANGUAGES } from '$/constants/lang';

import getSettingsItems from './config';
import st from './SettingsPage.module.scss';

const SettingsPage: FC = ({ i18n }: Ti18n) => {
    const { address } = useParams<Record<string, string>>();

    const [selectedLanguage, setSelectedLanguage] = useState('en');

    useEffect(() => {
        let defaultLanguage = 'en';
        const { language } = navigator;

        if (navigator && language) {
            try {
                const navigatorLangParts = language.split('-');

                if (navigatorLangParts.length > 1) {
                    const langCode = navigatorLangParts[0];

                    if (AVAILABLE_LANGUAGES[langCode]) {
                        defaultLanguage = langCode;
                    }
                }
            } catch (e) {
                console.info(`Cant find navigator language`, navigator);
            }
        }

        const lang = localStorage.getItem('ducks_language') || defaultLanguage;

        if (AVAILABLE_LANGUAGES[lang]) {
            i18n.changeLanguage(lang);
            setSelectedLanguage(lang);
        }
    }, [i18n]);

    const handleChangeLanguage = ({ currentTarget: { name } }) => {
        setSelectedLanguage(name);
        i18n.changeLanguage(name);
        localStorage.setItem('ducks_language', name);
    };

    return (
        <>
            {getSettingsItems({ address: address || '', selectedLanguage, handleChangeLanguage }).map(
                ({ i18nKey, component }) => (
                    <div className={st.row} key={i18nKey}>
                        <span className={st.label}>
                            <Trans i18nKey={i18nKey} />
                        </span>

                        {component}
                    </div>
                ),
            )}
        </>
    );
};

export default withTranslation()(SettingsPage);
