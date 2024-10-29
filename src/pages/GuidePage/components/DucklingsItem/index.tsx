import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { GuideLinks } from '$shared/utils/links';

import ducklingIcon from '$/assets/svg/duckling.svg';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import ROUTES from '$/constants/routes';
import GuideEnum from '$/pages/GuidePage/config';

import st from '../../GuidePage.module.scss';
import GuideAccordionSummary from '../GuideAccordionSummary';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const DucklingsItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.DUCKLINGS}
            title={t('guide_page.accordion.ducklings.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="guide_page.accordion.ducklings.text" />

            <Button
                fluid
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="cyan"
                startIcon={<img src={ducklingIcon} alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href={ROUTES.HATCH_DUCK}
            >
                <Trans i18nKey="guide_page.accordion.ducklings.buttons.hatch" />
            </Button>

            <div className={st.links}>
                <ExternalLink href={GuideLinks.HowGrowDuck_4}>
                    <Trans i18nKey="guide_page.accordion.ducklings.links.grow_duck.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default DucklingsItem;
