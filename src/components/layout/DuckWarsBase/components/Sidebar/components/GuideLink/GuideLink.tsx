import type { ReactElement } from 'react';
import { useTranslation } from 'react-i18next';

import ExternalLink from '$/components/common/ExternalLink';

import styles from './GuideLink.module.scss';

const GuideLink = (): ReactElement => {
    const { t } = useTranslation();

    return (
        <ExternalLink className={styles.Link} href={t('guide.dw_guide_link')}>
            {t('duck_wars.choose_farms.guide_link')}
        </ExternalLink>
    );
};

export default GuideLink;
