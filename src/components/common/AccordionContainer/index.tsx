import { useMemo, Fragment, ReactElement } from 'react';
import cn from 'classnames';

import useWindowSize from '$/hooks/useWindowSize';

import st from './AccordionContainer.module.scss';

interface Props {
    activeId: string;
    details: Record<string, ReactElement>;
    summaries: Array<{ id: string; item: ReactElement }>;
    summariesClassName?: string;
}

const Accordion = ({ activeId, summaries, details, summariesClassName }: Props): JSX.Element => {
    const { isMobile } = useWindowSize();
    const isHorizontal = !isMobile;
    const isVertical = isMobile;

    const itemsList = useMemo(
        () =>
            summaries.map(({ id, item }) => (
                <Fragment key={id}>
                    {item}

                    {isVertical && id === activeId && details[activeId]}
                </Fragment>
            )),
        [activeId, details, isVertical, summaries],
    );

    return (
        <div className={`${st.layout} guide-page-layout-event`}>
            <div className={cn(st.summaries, summariesClassName, 'guide-page-summaries-event')}>{itemsList}</div>

            {isHorizontal && (
                <div className={cn(st.content, 'guide-page-content-event')}>
                    <div className={st.contentInner}>{details[activeId]}</div>
                </div>
            )}
        </div>
    );
};

export default Accordion;
