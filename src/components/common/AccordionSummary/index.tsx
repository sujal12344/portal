import { FC, SyntheticEvent, ReactNode } from 'react';
import cn from 'classnames';

import st from './AccordionSummary.module.scss';

export type TitleProps = {
    id: string;
    onClick?: (e: SyntheticEvent) => void;
    titleClassName: string;
};

interface Props {
    id: string;
    title?: string;
    isOpen: boolean;
    className?: string;
    openClassName?: string;
    titleClassName?: string;
    onClick?: (e: SyntheticEvent) => void;
    getTitleComponent?: (props: TitleProps) => ReactNode;
}

const AccordionSummary: FC<Props> = ({
    id,
    title,
    isOpen,
    onClick,
    children,
    className,
    titleClassName,
    openClassName = '',
    getTitleComponent,
}) => {
    const defaultTitleComponent = (
        <button id={id} type="button" onClick={onClick} className={cn(st.title, titleClassName)}>
            {title}
        </button>
    );

    return (
        <div
            className={cn(
                st.summary,
                {
                    [st.isOpen]: isOpen,
                    [openClassName]: isOpen,
                    'accordion-summary-is-open-event': isOpen,
                },
                className,
            )}
        >
            {getTitleComponent?.({ id, onClick, titleClassName: st.title }) || defaultTitleComponent}

            {isOpen && children}
        </div>
    );
};

export default AccordionSummary;
