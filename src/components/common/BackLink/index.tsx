import { FC } from 'react';
import { useHistory } from 'react-router-dom';
import cn from 'classnames';

import st from './BackLink.module.scss';

interface IProps {
    className?: string;
}

const BackLink: FC<IProps> = ({ className }) => {
    const { length, goBack } = useHistory();

    if (length <= 1) {
        return null;
    }

    return (
        <button type="button" className={cn(st.backLink, className)} onClick={goBack}>
            ←
        </button>
    );
};

export default BackLink;
