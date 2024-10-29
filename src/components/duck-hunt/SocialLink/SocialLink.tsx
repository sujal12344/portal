import cn from 'classnames';
import { ReactNode } from 'react';

import st from './SocialLink.module.css';

interface Props {
    href: string;
    color: 'green' | 'violet' | 'blue';
    children: ReactNode;
    className?: string;
}

const SocialLink = ({ href, color, children, className }: Props): JSX.Element => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(st.link, st[color], className)}>
        {children}
    </a>
);

export default SocialLink;
