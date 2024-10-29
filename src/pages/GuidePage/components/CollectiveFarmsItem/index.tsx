import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { GuideLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import ROUTES from '$/constants/routes';
import GuideEnum from '$/pages/GuidePage/config';

import st from '../../GuidePage.module.scss';
import GuideAccordionSummary from '../GuideAccordionSummary';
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
