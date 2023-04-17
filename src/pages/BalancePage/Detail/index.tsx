import { FC } from 'react';

import TooltipItem from '$/components/old-pages/Portfolio/TooltipItem';

import st from './Detail.module.scss';

interface IProps {
    hidden?: boolean;
    withIcon?: boolean;
    id?: string;
    title?: string;
    tooltip?: string;
}

const Detail: FC<IProps> = ({ hidden, withIcon, id, children, title, tooltip }) => {
    if (!title || hidden) {
        return null;
    }

    const renderTitle = () => {
        const titleMarkup = <span className={st.title}>{title}</span>;

        if (tooltip) {
            return (
                <TooltipItem id={id} placement="top" content={tooltip}>
                    {titleMarkup}
                </TooltipItem>
            );
        }

        return titleMarkup;
    };

    return (
        <div className={st.detail}>
            {renderTitle()}

            <span className={st.value}>
                {children}
                {withIcon && <img src="/img/landingMain/egg-ico.svg" className={st.ico} alt="Egg" />}
            </span>
        </div>
    );
};

export default Detail;
