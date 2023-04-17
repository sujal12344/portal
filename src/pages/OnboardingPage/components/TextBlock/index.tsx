import cn from 'classnames';
import { ReactNode } from 'react';

import st from './TextBlock.module.scss';

interface Props {
    title: ReactNode;
    children?: ReactNode;
    className?: string;
}

const TextBlock = ({ title, children, className }: Props): JSX.Element => (
    <div className={cn(st.container, className)}>
        <h2 className={st.title}>{title}</h2>

        {children && <div className={st.text}>{children}</div>}
    </div>
);

export default TextBlock;
