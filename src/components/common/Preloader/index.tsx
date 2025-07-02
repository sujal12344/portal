import cn from 'classnames';
import { FC } from 'react';
import { Trans } from 'react-i18next';

import st from './Preloader.module.scss';
// import ArkimalsSVG from './ArkimalsSVG';
import IconSVG from './IconSVG';

interface IProps {
    isFullSize?: boolean;
    topText?: string;
    subText?: string;
    svgClass?: string;
    textClass?: string;
    className?: string;
    ns?: string;
}

const Preloader: FC<IProps> = ({ isFullSize, topText, subText, svgClass, textClass, className, ns }) => {
    return (
        <div className={cn(st.preloader, 'preloader-event', { [st.fullPage]: isFullSize }, className)}>
            {topText && (
                <p className={cn('top-text', textClass)}>
                    <Trans i18nKey={topText} ns={ns} />
                </p>
            )}

            <div className={svgClass}>
                <IconSVG className={st.svg} />
            </div>

            {subText && (
                <p className={textClass}>
                    <Trans i18nKey={subText} ns={ns} />
                </p>
            )}
        </div>
    );
};

export default Preloader;
