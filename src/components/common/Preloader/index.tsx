import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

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
}

const Preloader: FC<IProps> = ({ isFullSize, topText, subText, svgClass, textClass, className }) => {
    const { t } = useTranslation();

    return (
        <div className={cn(st.preloader, 'preloader-event', { [st.fullPage]: isFullSize }, className)}>
            {topText && <p className={cn('top-text', textClass)}>{t(topText)}</p>}

            <div className={svgClass}>
                <IconSVG className={st.svg} />
            </div>

            {subText && <p className={textClass}>{t(subText)}</p>}
        </div>
    );
};

export default Preloader;
