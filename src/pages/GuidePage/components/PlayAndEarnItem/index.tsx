import { FC, SyntheticEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import GuideEnum from '$/pages/GuidePage/config';
import ExternalLink from '$/components/common/ExternalLink';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import GuideAccordionSummary from '../GuideAccordionSummary';
import st from '../../GuidePage.module.scss';

interface Props {
    activeId: GuideEnum;
    onClick: (e: SyntheticEvent<HTMLButtonElement>) => void;
}

const PlayAndEarnItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();
    const isDuckcraftEnabled = useFeatureFlag('DUCKCRAFT_ENABLED');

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

                {isDuckcraftEnabled && (
                    <ExternalLink href={t('guide_page.accordion.playAndEarn.links.how_to_play_duckcraft.link')}>
                        <Trans i18nKey="guide_page.accordion.playAndEarn.links.how_to_play_duckcraft.title" />
                    </ExternalLink>
                )}

                <ExternalLink href={t('guide_page.accordion.playAndEarn.links.how_to_play_metarace.link')}>
                    <Trans i18nKey="guide_page.accordion.playAndEarn.links.how_to_play_metarace.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default PlayAndEarnItem;
