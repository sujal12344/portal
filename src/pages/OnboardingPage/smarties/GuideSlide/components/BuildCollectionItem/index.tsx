import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import imgDollar from '$/assets/svg/button-circles/dollar.svg';
import imgHatch from '$/assets/svg/button-circles/eggs.svg';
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

const BuildCollectionItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();

    return (
        <GuideAccordionSummary
            id={GuideEnum.BUILD_COLLECTION}
            title={t('onboarding.slides.guide.build_collection.item.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Text as="p">
                <Trans i18nKey="onboarding.slides.guide.build_collection.item.text_1" />
            </Text>

            <br />

            <Text as="p">
                <Trans i18nKey="onboarding.slides.guide.build_collection.item.text_2" />
            </Text>

            <Button
                fluid
                external
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="genotype"
                startIcon={<img src={imgDollar} alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href={ROUTES.MARKETPLACE_OFFERS}
            >
                <Text as="p">
                    <Trans
                        i18nKey="onboarding.slides.guide.build_collection.item.buttons.trade.title"
                        components={{
                            span: <Text className={st.yellow} color="yellow" />,
                        }}
                        values={{ value: '8.3' }}
                    />
                </Text>
            </Button>

            <Button
                fluid
                external
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="yellow"
                startIcon={<img src={imgHatch} alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href={ROUTES.HATCH_DUCK}
            >
                <Trans i18nKey="onboarding.slides.guide.build_collection.item.buttons.hatch.title" />
            </Button>

            <div className={st.links}>
                <ExternalLink href={t('onboarding.slides.guide.build_collection.item.links.about.link')}>
                    <Trans i18nKey="onboarding.slides.guide.build_collection.item.links.about.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default BuildCollectionItem;
