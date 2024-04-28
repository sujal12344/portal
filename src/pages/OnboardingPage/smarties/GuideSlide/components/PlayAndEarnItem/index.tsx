import { FC } from 'react';
import cn from 'classnames';
import { Trans, useTranslation } from 'react-i18next';

import ExternalLink from '$/components/common/ExternalLink';
import Button from '$/components/common/Button';
import ROUTES from '$/constants/routes';
import Text from '$/components/common/Text';

import GuideEnum from '../../config';
import GuideAccordionSummary from '../GuideAccordionSummary';
import st from '../../GuideSlide.module.scss';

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
            title={t('onboarding.slides.guide.play_and_earn.item.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Trans i18nKey="onboarding.slides.guide.play_and_earn.item.text" />

            <Button
                fluid
                external
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="rose"
                startIcon={<img src="/img/metaverse/metarace_img.png" alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href={ROUTES.METARACE}
            >
                <div>
                    <Text as="p" block>
                        <Trans
                            i18nKey="onboarding.slides.guide.play_and_earn.item.buttons.metarace.title"
                            components={{
                                span: <Text className={st.yellow} color="yellow" />,
                            }}
                        />
                    </Text>

                    <Text transparent block as="p" size="small">
                        <Trans i18nKey="onboarding.slides.guide.play_and_earn.item.buttons.metarace.text" />
                    </Text>
                </div>
            </Button>

            <Button
                fluid
                external
                className={st.iconBtn}
                size="big"
                type="icon-rounded"
                color="pink"
                startIcon={<img src="/img/metaverse/wars_img.png" alt="" className={cn(st.icon, st.iconBtnImg)} />}
                href="/promo/fight"
            >
                <div>
                    <Text as="p" block>
                        <Trans
                            i18nKey="onboarding.slides.guide.play_and_earn.item.buttons.duck_wars.title"
                            components={{
                                span: <Text className={st.yellow} color="yellow" />,
                            }}
                        />
                    </Text>

                    <Text transparent block as="p" size="small">
                        <Trans i18nKey="onboarding.slides.guide.play_and_earn.item.buttons.duck_wars.text" />
                    </Text>
                </div>
            </Button>

            <div className={st.links}>
                <ExternalLink href={t('onboarding.slides.guide.play_and_earn.item.links.metarace.link')}>
                    <Trans i18nKey="onboarding.slides.guide.play_and_earn.item.links.metarace.title" />
                </ExternalLink>

                <ExternalLink href={t('onboarding.slides.guide.play_and_earn.item.links.duck_wars.link')}>
                    <Trans i18nKey="onboarding.slides.guide.play_and_earn.item.links.duck_wars.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default PlayAndEarnItem;
