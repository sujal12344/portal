import dayjs from 'dayjs';
import { useMemo, useState, VFC } from 'react';
import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import Timer, { TimeFormatsEnum } from '$/components/common/Timer';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

interface Props {
    depositTimeStart: number;
    timerClassName?: string;
}

const ExpectationText: VFC<Props> = ({ depositTimeStart, timerClassName }) => {
    const expectedDateTime = useMemo(() => dayjs(depositTimeStart).add(1, 'hour'), [depositTimeStart]);
    const [isWaitMoreThanHour, setWaitMoreThanHour] = useState(() => expectedDateTime.valueOf() < dayjs().valueOf());
    const handleFinished = useEffectiveCallback(() => setWaitMoreThanHour(true));

    const lessOneHourText = (
        <>
            <Trans i18nKey="buy_egg.steps.expectation.expect_not_for_long" />
            <Text className={timerClassName}>
                <Timer
                    onFinished={handleFinished}
                    deadline={expectedDateTime.toISOString()}
                    format={TimeFormatsEnum.MM_SS}
                />
            </Text>
        </>
    );

    const moreOneHourText = <Trans i18nKey="buy_egg.steps.expectation.expect_for_a_long_time" />;

    return isWaitMoreThanHour ? moreOneHourText : lessOneHourText;
};

export default ExpectationText;
