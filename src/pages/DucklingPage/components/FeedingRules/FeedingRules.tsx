import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import ToggleBlock from '$/components/ToggleBlock';
import useAppConfig from '$/hooks/useAppConfig';

interface Props {
    children: ReactNode | ReactNode[];
}

const FeedingRules = ({ children }: Props): JSX.Element => {
    const { t } = useTranslation('DucklingPage');
    const DUCKLING_GUIDE_LINK = useAppConfig('GUIDE_LINK', 'DUCKLING');

    return (
        <ToggleBlock title={t('blocks.feeding_rules.title')} size="mid">
            {children}
            <a href={DUCKLING_GUIDE_LINK} target="_blank" rel="noreferrer">
                {t('blocks.feeding_rules.guide')}
            </a>
        </ToggleBlock>
    );
};

export default FeedingRules;
