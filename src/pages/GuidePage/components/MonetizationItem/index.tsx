import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import GuideEnum from '$/pages/GuidePage/config';
import ExternalLink from '$/components/common/ExternalLink';

import GuideAccordionSummary from '../GuideAccordionSummary';
import st from '../../GuidePage.module.scss';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const MonetizationItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.MONETIZATION}
            title={t('guide_page.accordion.monetization.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="guide_page.accordion.monetization.text" />

            <div className={st.links}>
                <ExternalLink href={t('guide_page.accordion.monetization.links.produce_eggs.link')}>
                    <Trans i18nKey="guide_page.accordion.monetization.links.produce_eggs.title" />
                </ExternalLink>

                <ExternalLink href={t('guide_page.accordion.monetization.links.sell_duck.link')}>
                    <Trans i18nKey="guide_page.accordion.monetization.links.sell_duck.title" />
                </ExternalLink>

                <ExternalLink href={t('guide_page.accordion.monetization.links.open_sea.link')}>
                    <Trans i18nKey="guide_page.accordion.monetization.links.open_sea.title" />
                </ExternalLink>

                <ExternalLink href={t('guide_page.accordion.monetization.links.duck_wars.link')}>
                    <Trans i18nKey="guide_page.accordion.monetization.links.duck_wars.title" />
                </ExternalLink>

                <ExternalLink href={t('guide_page.accordion.monetization.links.meta_race.link')}>
                    <Trans i18nKey="guide_page.accordion.monetization.links.meta_race.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default MonetizationItem;
