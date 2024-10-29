import cn from 'classnames';
import { FC, MouseEvent } from 'react';

import st from './ExternalLink.module.scss';

interface Props {
    href: string;
    className?: string;
    onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}

const ExternalLink: FC<Props> = ({ href, className, children, onClick }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(st.link, className)} onClick={onClick}>
        {children}&nbsp;&#8599;
    </a>
);

export default ExternalLink;
