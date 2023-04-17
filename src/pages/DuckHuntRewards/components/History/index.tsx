import dayjs from 'dayjs';
import { VFC } from 'react';

import Text from '$/components/common/Text';
import { SHORT_DATE_TIME } from '$/constants';
import { formatCurrency } from '$/services/utils';

import rewards from './config';
import st from './History.module.scss';

const History: VFC = () => (
    <ul className={st.container}>
        {rewards.map(({ datetime, value, inDollars }) => (
            <li key={datetime} className={st.reward}>
                <Text transparent as="p" size="small" color="white" className={st.date}>
                    {dayjs(datetime).format(SHORT_DATE_TIME)}
                </Text>
                <Text size="medium" color="white" className={st.value}>
                    {value}
                </Text>
                &nbsp;
                <Text transparent size="medium" color="white">
                    ~{formatCurrency(inDollars)}
                </Text>
            </li>
        ))}
    </ul>
);

export default History;
