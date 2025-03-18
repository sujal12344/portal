import cn from 'classnames';
import { ComponentProps, FC, useCallback } from 'react';
import { NavLink } from 'react-router-dom';

import AccordionSummary, { TitleProps } from '$/components/common/AccordionSummary';

import st from './BuyEggAccordionSummary.module.scss';

type Props = Omit<ComponentProps<typeof AccordionSummary>, 'className' | 'titleClassName' | 'isOpen'> & {
    activeId: string;
    isExternal?: boolean;
    href?: string;
    isHidden?: boolean;
    isAlwaysOpen?: boolean;
    turnOffRouting?: boolean;
};

const BuyEggAccordionSummary: FC<Props> = ({
    children,
    isExternal,
    isHidden,
    isAlwaysOpen,
    activeId,
    id,
    href,
    turnOffRouting,
    openClassName,
    title,
    getTitleComponent,
    ...props
}) => {
    const getLocalTitleComponent = useCallback(
        ({ id, onClick, titleClassName }: TitleProps) => {
            if (href && isExternal) {
                return (
                    <a
                        id={id}
                        onClick={onClick}
                        href={href}
                        className={cn(titleClassName, st.title, st.external, 'accordion-summary-egg-title-event')}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {title}
                    </a>
                );
            }

            if (href && !isExternal && !turnOffRouting) {
                return (
                    <NavLink
                        id={id}
                        onClick={onClick}
                        to={href}
                        className={({ isActive }) =>
                            cn(titleClassName, st.title, 'accordion-summary-egg-title-event', { [st.isOpen]: isActive })
                        }
                    >
                        {title}
                    </NavLink>
                );
            }

            if (isAlwaysOpen) {
                return <p className={cn(titleClassName, st.title, 'accordion-summary-egg-title-event')}>{title}</p>;
            }
        },
        [href, isAlwaysOpen, isExternal, title, turnOffRouting],
    );

    return (
        <AccordionSummary
            id={id}
            className={cn(st.summary, {
                [st.hidden]: isHidden,
                [st.alwaysOpen]: isAlwaysOpen,
                'accordion-summary-event-hidden': isHidden,
                'accordion-summary-event': isAlwaysOpen,
            })}
            openClassName={cn(st.isOpen, openClassName)}
            titleClassName={cn(st.title, { [st.external]: isExternal })}
            isOpen={isAlwaysOpen || activeId === id}
            title={title}
            getTitleComponent={getTitleComponent || getLocalTitleComponent}
            {...props}
        >
            {children}
        </AccordionSummary>
    );
};

export default BuyEggAccordionSummary;
