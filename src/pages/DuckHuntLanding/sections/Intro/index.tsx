import React, { VFC } from 'react';
import { useRecoilState } from 'recoil';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import { ROUTES } from '$/constants';
import Button from '$/components/common/Button';
import IntroView from '$/components/duck-hunt/IntroView';
import Timer, { TimeFormatsEnum } from '$/components/common/Timer';
import Text from '$/components/common/Text';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import HuntText from '$/components/duck-hunt/HuntText';
import useAppConfig from '$/hooks/useAppConfig';

import { timerIsFinishedAtom } from '../../states';
import st from './Intro.module.scss';

const Intro: VFC = () => {
    const { isAuth } = useAuth();
    const deadline = useAppConfig('DUCK_HUNT', 'LAUNCH_DATE');
    const [isTimerFinished, setIsFinished] = useRecoilState(timerIsFinishedAtom);
    const finishTimer = useEffectiveCallback(() => setIsFinished(true));

    return (
        <section className={st.container}>
            <IntroView>
                <div className={st.footer}>
                    {isTimerFinished ? (
                        <>
                            <Button fluid size="medium" className={st.button} href={ROUTES.HUNT_MAP}>
                                <Trans i18nKey="duck_hunt_landing.join" />
                            </Button>

                            {!isAuth && (
                                <Button
                                    fluid
                                    size="medium"
                                    className={cn(st.button, st.transparent)}
                                    href={`${ROUTES.LOGIN}?returnUrl=${window.location.href}`}
                                >
                                    <Trans i18nKey="duck_hunt_landing.login" />
                                </Button>
                            )}
                        </>
                    ) : (
                        <div className={st.timerBlock}>
                            <Text size="small" uppercase>
                                <Trans i18nKey="duck_hunt_landing.intro.timer_caption" />
                            </Text>

                            <HuntText as="p" size="h5" color="black">
                                <Timer onFinished={finishTimer} deadline={deadline} format={TimeFormatsEnum.HH_MM_SS} />
                            </HuntText>
                        </div>
                    )}
                </div>
            </IntroView>
        </section>
    );
};

export default Intro;
