import cn from 'classnames';
import { FC } from 'react';
import { useNavigate, useNavigationType } from 'react-router-dom';

import st from './BackLink.module.scss';

interface IProps {
    className?: string;
}

const BackLink: FC<IProps> = ({ className }) => {
    const navigate = useNavigate();
    const navigationType = useNavigationType();

    if (navigationType === 'POP') {
        return null;
    }

    return (
        <button type="button" className={cn(st.backLink, className)} onClick={() => navigate(-1)}>
            ←
        </button>
    );
};

export default BackLink;
