import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import perchIcon from '$/assets/svg/perch.svg';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import ROUTES from '$/constants/routes';

import st from '../../GuideSlide.module.scss';
import GuideEnum from '../../config';
import GuideAccordionSummary from '../GuideAccordionSummary';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const PassiveIncomeItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.PASSIVE_INCOME}
            title={t('onboarding.slides.guide.passive_income.item.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Text as="p">
                <Trans i18nKey="onboarding.slides.guide.passive_income.item.text_1" />
            </Text>

            <br />

            <Text as="p">
                <Trans i18nKey="onboarding.slides.guide.passive_income.item.text_2" />
            </Text>

            <Button
                fluid
                external
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="secondary"
                startIcon={<img src={perchIcon} alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href={ROUTES.MARKETPLACE_OFFERS}
            >
                <div>
                    <Text as="p" block>
                        <Trans
                            i18nKey="onboarding.slides.guide.passive_income.item.buttons.farming.title"
                            components={{
                                span: <Text className={st.yellow} color="yellow" />,
                            }}
                            values={{
                                value: '0.6',
                            }}
                        />
                    </Text>

                    <Text transparent block as="p" size="small">
                        <Trans i18nKey="onboarding.slides.guide.passive_income.item.buttons.farming.text" />
                    </Text>
                </div>
            </Button>

            <div className={st.links}>
                <ExternalLink href={t('onboarding.slides.guide.passive_income.item.links.farming.link')}>
                    <Trans i18nKey="onboarding.slides.guide.passive_income.item.links.farming.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default PassiveIncomeItem;
