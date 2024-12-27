import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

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

const DucksItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.DUCKS}
            title={t('guide_page.accordion.ducks.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="guide_page.accordion.ducks.text" />

            <div className={st.links}>
                <ExternalLink href={GuideLinks.EveryThingAboutDucks_1}>
                    <Trans i18nKey="guide_page.accordion.ducks.links.about_ducks.title" />
                </ExternalLink>
                <ExternalLink href={GuideLinks.EveryThingAboutTurtles_1}>
                    <Trans i18nKey="guide_page.accordion.ducks.links.about_turtles.title" />
                </ExternalLink>
                <ExternalLink href={GuideLinks.EveryThingAboutCanines_1}>
                    <Trans i18nKey="guide_page.accordion.ducks.links.about_canines.title" />
                </ExternalLink>
                <ExternalLink href={GuideLinks.EveryThingAboutFelines_1}>
                    <Trans i18nKey="guide_page.accordion.ducks.links.about_felines.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default DucksItem;
