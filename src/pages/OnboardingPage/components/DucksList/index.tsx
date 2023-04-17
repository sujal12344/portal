import cn from 'classnames';
import { ReactNode, useCallback, useState } from 'react';
import { Trans } from 'react-i18next';

import { useSwiper } from 'swiper/react';

import st from './DucksList.module.scss';

interface Props {
    className?: string;
    showHint?: boolean;
    children: ReactNode | ReactNode[];
}

const DucksList = ({ children, className, showHint }: Props): JSX.Element => {
    const [showTooltip, setShowTooltip] = useState(showHint);
    const swiper = useSwiper();

    const handleStart = useCallback(() => {
        swiper.disable();
        setShowTooltip(false);
    }, [swiper]);

    const handleEnd = useCallback(() => {
        swiper.enable();
    }, [swiper]);

    return (
        <ul
            className={cn(st.list, { [st.showHint]: showTooltip }, className)}
            onTouchStart={handleStart}
            onTouchMove={handleStart}
            onTouchEnd={handleEnd}
        >
            {children}

            <li className={st.tooltip}>
                <Trans i18nKey="onboarding.controls.slider_hint" />
            </li>
        </ul>
    );
};

export default DucksList;
