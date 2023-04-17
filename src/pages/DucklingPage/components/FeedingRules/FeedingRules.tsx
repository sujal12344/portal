import React, { ReactNode } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import useAppConfig from '$/hooks/useAppConfig';
import ToggleBlock from '$/components/ToggleBlock';

interface Props {
    children: ReactNode | ReactNode[];
}

const FeedingRules = ({ children }: Props): JSX.Element => {
    const { t } = useTranslation();
    const DUCKLING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'DUCKLING');

    return (
        <ToggleBlock title={t('duckling_page.blocks.feeding_rules.title')} size="mid">
            {children}
            <a href={DUCKLING_GUIDE_LINK} target="_blank" rel="noreferrer">
                <Trans i18nKey="duckling_page.blocks.feeding_rules.guide" />
            </a>
        </ToggleBlock>
    );
};

export default FeedingRules;
