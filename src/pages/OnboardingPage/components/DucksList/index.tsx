import cn from 'classnames';
import { ReactNode, useCallback, useState } from 'react';
import { Trans } from 'react-i18next';

import { useSwiper } from 'swiper/react';

import st from './DucksList.module.scss';

interface Props {
    className?: string;
    showHint?: boolean;
    children: ReactNode | ReactNode[];
    asColumn?: boolean;
}

const DucksList = ({ children, className, showHint, asColumn }: Props): JSX.Element => {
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
            className={cn(st.list, { [st.showHint]: showTooltip, [st.column]: asColumn }, className)}
            onTouchStart={handleStart}
            onTouchMove={handleStart}
            onTouchEnd={handleEnd}
        >
            <li className={st.tooltip}>
                <Trans ns="OnboardingPage" i18nKey="controls.slider_hint" />
            </li>

            {children}
        </ul>
    );
};

export default DucksList;
