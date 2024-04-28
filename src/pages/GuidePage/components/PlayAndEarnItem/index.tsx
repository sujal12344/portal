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

const PlayAndEarnItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.PLAY_AND_EARN}
            title={t('guide_page.accordion.playAndEarn.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="guide_page.accordion.playAndEarn.text" />

            <div className={st.links}>
                <ExternalLink href={t('guide_page.accordion.playAndEarn.links.duck_paper.link')}>
                    <Trans i18nKey="guide_page.accordion.playAndEarn.links.duck_paper.title" />
                </ExternalLink>

                <ExternalLink href={t('guide_page.accordion.playAndEarn.links.how_to_play_duck_wars.link')}>
                    <Trans i18nKey="guide_page.accordion.playAndEarn.links.how_to_play_duck_wars.title" />
                </ExternalLink>

                <ExternalLink href={t('guide_page.accordion.playAndEarn.links.how_to_play_metarace.link')}>
                    <Trans i18nKey="guide_page.accordion.playAndEarn.links.how_to_play_metarace.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default PlayAndEarnItem;
