import { memo, FC } from 'react';
import dayjs from 'dayjs';

import Timer, { TimeFormatsEnum } from '$/components/common/Timer';

import st from './TimeLeftBlock.module.css';

const TimeLeftBlock: FC<{ target?: number; started?: boolean }> = ({ target = 0, started = false }) => (
    <section className={st.background}>
        <div className={st.content}>
            <h2 className={st.subtitle}>
                <div>{started ? 'Time Left' : 'Will start at'} </div>
                <span className={st.time}>
                    {target && <Timer deadline={dayjs(target).toISOString()} format={TimeFormatsEnum.DAYS_FULL} />}
                </span>
            </h2>
        </div>
    </section>
);

export default memo(TimeLeftBlock);
