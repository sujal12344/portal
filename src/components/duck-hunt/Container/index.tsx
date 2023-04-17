import { FC } from 'react';
import cn from 'classnames';

import st from './Container.module.scss';

interface Props {
    className?: string;
}

const Container: FC<Props> = ({ children, className }) => <div className={cn(st.container, className)}>{children}</div>;

export default Container;
