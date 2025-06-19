import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import GuideEnum from '$/pages/GuidePage/config';

import GuideAccordionSummary from '../GuideAccordionSummary';
import ExternalLink from '$/components/common/ExternalLink';
import { GuideLinks } from '$shared/utils/links';
import st from '../../styles.module.scss';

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
                <ExternalLink href={GuideLinks.HowToPlayDuckHunt_5}>
                    <Trans i18nKey="guide_page.accordion.playAndEarn.links.how_to_play_duck_hunt.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default PlayAndEarnItem;
