import { FC, memo, useMemo } from 'react';
import cn from 'classnames';

import useWindowSize from '$/hooks/useWindowSize';

import st from './ProgressBlock.module.css';
import progressItems from './progressItems';
import calculateWidthFromCount from './calculateWidthFromCount';

const ProgressBlock: FC<{ ticketsCount?: number }> = ({ ticketsCount = 750 }) => {
    const width = useMemo(() => calculateWidthFromCount(ticketsCount, progressItems), [ticketsCount]);
    const { isMobile } = useWindowSize();

    return (
        <section className={st.background}>
            <div className={st.content}>
                <h2 className={st.title}>
                    So far,<span className={st.count}> {ticketsCount} tickets</span> have been purchased
                </h2>
                <h3 className={st.subtitle}>
                    The more tickets purchased by players in total, the more prizes will be drawn
                </h3>

                <div className={st.progressCont}>
                    <div className={st.progressBackgroundCont}>
                        <div className={st.progressBackground}>
                            {progressItems.map((item) => (
                                <div key={item.id} className={st.progressSection}>
                                    <div className={cn([st.prize, item.prizeClassName])}>{item.prize}</div>
                                    <div className={cn([st.ticketsCount, item.ticketsClassName])}>{item.tickets}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className={st.activeProgress} style={isMobile ? { height: width } : { width }} />
                </div>
            </div>
        </section>
    );
};

export default memo(ProgressBlock);
