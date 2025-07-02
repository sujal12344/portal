import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { GuideLinks } from '$shared/utils/links';

import ExternalLink from '$/components/common/ExternalLink';
import GuideEnum from '$/pages/GuidePage/config';

import st from '../../GuidePage.module.scss';
import GuideAccordionSummary from '../GuideAccordionSummary';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const MonetizationItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation('GuidePage');

    return (
        <GuideAccordionSummary
            id={GuideEnum.MONETIZATION}
            title={t('accordion.monetization.title')}
            activeId={activeId}
            onClick={onClick}
        >
            {t('accordion.monetization.text')}

            <div className={st.links}>
                <ExternalLink href={GuideLinks.Farming_3}>
                    {t('accordion.monetization.links.produce_eggs.title')}
                </ExternalLink>

                <ExternalLink href={GuideLinks.Marketplace_3}>
                    {t('accordion.monetization.links.sell_duck.title')}
                </ExternalLink>

                <ExternalLink href={GuideLinks.DuckHuntNdRentalIMO_3}>
                    {t('accordion.monetization.links.duck_hunt.title')}
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default MonetizationItem;
