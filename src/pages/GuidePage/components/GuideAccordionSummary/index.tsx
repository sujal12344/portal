import { ComponentProps, FC } from 'react';

import AccordionSummary from '$/components/common/AccordionSummary';

import st from './GuideAccordionSummary.module.scss';

type Props = Omit<
    ComponentProps<typeof AccordionSummary>,
    'className' | 'openClassName' | 'titleClassName' | 'isOpen'
> & {
    activeId: string;
};

const GuideAccordionSummary: FC<Props> = ({ children, activeId, id, ...props }) => (
    <AccordionSummary
        id={id}
        isOpen={id === activeId}
        className={`${st.summary} guide-page-summary-event`}
        openClassName={st.isOpen}
        titleClassName={st.title}
        {...props}
    >
        {children}
    </AccordionSummary>
);

export default GuideAccordionSummary;
