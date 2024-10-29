import cn from 'classnames';
import { ReactNode } from 'react';

import st from './WelcomeView.module.scss';

interface Props {
    title?: ReactNode;
    className?: string;
    children: ReactNode | ReactNode[];
}

const WelcomeContent = ({ title, className, children }: Props): JSX.Element => (
    <div className={cn(st.welcomeView, className)}>
        {title && <p className={st.title}>{title}</p>}

        {children}
    </div>
);

export default WelcomeContent;
