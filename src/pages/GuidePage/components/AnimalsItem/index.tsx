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

const AnimalsItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.ANIMALS}
            title={t('guide_page.accordion.animals.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="guide_page.accordion.animals.text" />

            <div className={st.links}>
                <ExternalLink href={GuideLinks.EverythingAboutDucks_1}>
                    <Trans i18nKey="guide_page.accordion.animals.links.about_ducks.title" />
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutTurtles_1}>
                    <Trans i18nKey="guide_page.accordion.animals.links.about_turtles.title" />
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutCanines_1}>
                    <Trans i18nKey="guide_page.accordion.animals.links.about_canines.title" />
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutFelines_1}>
                    <Trans i18nKey="guide_page.accordion.animals.links.about_felines.title" />
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutEagles_1}>
                    <Trans i18nKey="guide_page.accordion.animals.links.about_eagles.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default AnimalsItem;
