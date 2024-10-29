import cn from 'classnames';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import imgQrCode from '$/assets/img/hunt-qr-code.png';
import imgGlasses from '$/assets/svg/optic-glasses.svg';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import ROUTES from '$/constants/routes';
import useWindowSize from '$/hooks/useWindowSize';

import commonSt from '../../GuideSlide.module.scss';
import GuideEnum from '../../config';
import GuideAccordionSummary from '../GuideAccordionSummary';
import st from './MoveAndEarnItem.module.scss';

interface Props {
    activeId: GuideEnum;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const MoveAndEarnItem: FC<Props> = ({ activeId, onClick }) => {
    const { t } = useTranslation();
    const { isMobile } = useWindowSize();

    return (
        <GuideAccordionSummary
            id={GuideEnum.MOVE_AND_EARN}
            title={t('onboarding.slides.guide.move_and_earn.item.title')}
            activeId={activeId}
            onClick={onClick}
        >
            <Text as="p">
                <Trans i18nKey="onboarding.slides.guide.move_and_earn.item.text_1" />
            </Text>

            <br />

            <Text as="p">
                <Trans i18nKey="onboarding.slides.guide.move_and_earn.item.text_2" />
            </Text>

            <div className={st.row}>
                <Button
                    fluid
                    external
                    className={cn(commonSt.iconBtn, st.button)}
                    size="big"
                    type="icon-rounded"
                    color="rose"
                    startIcon={<img src={imgGlasses} alt="" className={cn(commonSt.icon, commonSt.iconBtnImg)} />}
                    href={ROUTES.HUNT}
                >
                    <div>
                        <Text as="p" block>
                            <Trans
                                i18nKey="onboarding.slides.guide.move_and_earn.item.buttons.hunt.title"
                                components={{
                                    span: <Text className={commonSt.yellow} color="yellow" />,
                                }}
                            />
                        </Text>

                        <Text transparent block as="p" size="small">
                            <Trans i18nKey="onboarding.slides.guide.move_and_earn.item.buttons.hunt.text" />
                        </Text>
                    </div>
                </Button>

                {!isMobile && (
                    <div className={st.qr}>
                        <img src={imgQrCode} alt="" />

                        <Text size="small" className={st.qrText}>
                            <Trans i18nKey="onboarding.slides.guide.move_and_earn.item.links.qr.title" />
                        </Text>
                    </div>
                )}
            </div>

            <div className={commonSt.links}>
                <ExternalLink href={t('onboarding.slides.guide.move_and_earn.item.links.hunt.link')}>
                    <Trans i18nKey="onboarding.slides.guide.move_and_earn.item.links.hunt.title" />
                </ExternalLink>
            </div>
        </GuideAccordionSummary>
    );
};

export default MoveAndEarnItem;
