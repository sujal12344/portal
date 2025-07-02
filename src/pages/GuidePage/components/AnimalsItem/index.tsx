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

const AnimalsItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation('GuidePage');

    return (
        <GuideAccordionSummary
            id={GuideEnum.ANIMALS}
            title={t('accordion.animals.title')}
            activeId={activeId}
            onClick={onClick}
        >
            {t('accordion.animals.text')}

            <div className={st.links}>
                <ExternalLink href={GuideLinks.EverythingAboutDucks_1}>
                    {t('accordion.animals.links.about_ducks.title')}
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutTurtles_1}>
                    {t('accordion.animals.links.about_turtles.title')}
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutCanines_1}>
                    {t('accordion.animals.links.about_canines.title')}
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutFelines_1}>
                    {t('accordion.animals.links.about_felines.title')}
                </ExternalLink>
                <ExternalLink href={GuideLinks.EverythingAboutEagles_1}>
                    {t('accordion.animals.links.about_eagles.title')}
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default AnimalsItem;
