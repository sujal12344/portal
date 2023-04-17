import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import throttle from '$/utils/throttle';

import commonSt from '../../Landing.module.scss';
import DucksSvg from '../DucksSvg';
import st from './Intro.module.scss';

const Intro = (): JSX.Element => {
    const { t } = useTranslation();
    const introRef = useRef<HTMLDivElement>(null);
    const [percent, setPercent] = useState(0);
    const TEXT_CHANGE_THRESHOLD = 0.3;

    useEffect(() => {
        const scrollHandler = () => {
            throttle(() => {
                const { innerHeight, scrollY } = window;
                const calculatedPercent = (1 - (innerHeight - scrollY) / innerHeight) / 2;
                setPercent(Math.min(calculatedPercent, 1));
            }, 200);
        };

        document.addEventListener('scroll', scrollHandler, { passive: true });

        return () => document.removeEventListener('scroll', scrollHandler);
    }, []);

    return (
        <div ref={introRef} className={st.intro}>
            <div className={st.sticky}>
                <div className={st.svgSection}>
                    <DucksSvg scrolledPercent={percent} />
                </div>

                <div className={st.textSection}>
                    <div className={st.textSectionTop}>
                        <div
                            className={cn(st.textBlock, st.textBlockOne, {
                                [st.visible]: percent < TEXT_CHANGE_THRESHOLD,
                            })}
                        >
                            <div className={st.textBlockTitle}>{t('landing_main.intro.intro__title')}</div>
                            <div className={st.textBlockText}>{t('landing_main.intro.intro__textBlock--first')}</div>
                        </div>

                        <div
                            className={cn(st.textBlock, st.textBlockTwo, {
                                [st.visible]: percent >= TEXT_CHANGE_THRESHOLD,
                            })}
                        >
                            <div className={st.textBlockText}>{t('landing_main.intro.intro__textBlock--second')}</div>
                        </div>

                        <Button href={ROUTES.WELCOME} className={cn(commonSt.button, st.joinButton)}>
                            {t('landing_main.intro.btn.start')}
                        </Button>
                    </div>

                    <svg
                        className={st.arrowDown}
                        xmlns="http://www.w3.org/2000/svg"
                        width="12"
                        height="15"
                        viewBox="0 0 12 15"
                        fill="none"
                    >
                        <path
                            d="M6.634 11.25L6.634 0.701999L5.05 0.701999L5.05 11.25L1.252 7.434L0.244 8.442L5.842 14.04L11.44 8.442L10.45 7.434L6.634 11.25Z"
                            fill="white"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
};

export default Intro;
