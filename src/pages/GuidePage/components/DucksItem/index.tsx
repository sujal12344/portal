import { FC } from 'react';
import cn from 'classnames';
import { Trans, useTranslation } from 'react-i18next';

import { GuideLinks } from '$shared/utils/links';

import GuideEnum from '$/pages/GuidePage/config';
import ExternalLink from '$/components/common/ExternalLink';
import eggsIcon from '$/assets/svg/eggs.svg';
import duckIcon from '$/assets/svg/duck.svg';
import Button from '$/components/common/Button';
import ROUTES from '$/constants/routes';

import GuideAccordionSummary from '../GuideAccordionSummary';
import st from '../../GuidePage.module.scss';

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

            <Button
                fluid
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="secondary"
                startIcon={<img src={eggsIcon} alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href={ROUTES.HATCH_DUCK}
            >
                <Trans i18nKey="guide_page.accordion.ducks.buttons.hatch" />
            </Button>

            <Button
                fluid
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="pink"
                startIcon={<img src={duckIcon} alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href={ROUTES.MARKETPLACE_OFFERS}
            >
                <Trans i18nKey="guide_page.accordion.ducks.buttons.buy" />
            </Button>

            <div className={st.links}>
                <ExternalLink href={GuideLinks.EveryThingAboutDucks_1}>
                    <Trans i18nKey="guide_page.accordion.ducks.links.about_ducks.title" />
                </ExternalLink>

                <ExternalLink href={GuideLinks.HowGetStrongDuck_1}>
                    <Trans i18nKey="guide_page.accordion.ducks.links.get_strong_duck.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default DucksItem;
