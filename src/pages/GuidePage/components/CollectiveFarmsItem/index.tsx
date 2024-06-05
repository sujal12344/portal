import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import cn from 'classnames';

import { GuideLinks } from '$shared/utils/links';

import GuideEnum from '$/pages/GuidePage/config';
import ExternalLink from '$/components/common/ExternalLink';
import Button from '$/components/common/Button';
import ROUTES from '$/constants/routes';

import GuideAccordionSummary from '../GuideAccordionSummary';
import st from '../../GuidePage.module.scss';
import eggIcon from './assets/eggWithShadow.svg';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const CollectiveFarmsItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.COLLECTIVE_FARMS}
            title={t('guide_page.accordion.collective_farms.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="guide_page.accordion.collective_farms.text" />

            <Button
                fluid
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="green"
                startIcon={<img src={eggIcon} alt="" className={cn(st.icon, st.iconBtnImg, st.iconEgg)} />}
                href={ROUTES.COLLECTIVE_FARMS}
            >
                <Trans i18nKey="guide_page.accordion.collective_farms.buttons.invest" />
            </Button>

            <div className={st.links}>
                <ExternalLink href={GuideLinks.HowToInvest_6}>
                    <Trans i18nKey="guide_page.accordion.collective_farms.links.invest.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default CollectiveFarmsItem;
