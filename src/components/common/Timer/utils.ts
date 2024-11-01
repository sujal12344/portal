import dayjs from 'dayjs';

import formatsMap from './config';
import { Time, TimeFormatsEnum } from './types';

const getTimeToDeadline = (deadline: string | Date, showDays?: boolean): Time => {
    const timestampDiff = dayjs(deadline).valueOf() - dayjs().valueOf();
    const secondsDiff = timestampDiff / 1000;

    const hours = showDays ? Math.floor((secondsDiff / (60 * 60)) % 24) : Math.floor(secondsDiff / 3600);
    const minutes = Math.floor((secondsDiff % 3600) / 60);
    const seconds = Math.floor((secondsDiff % 3600) % 60);
    const days = Math.floor(secondsDiff / (60 * 60 * 24));

    return { days, hours, minutes, seconds, timestampDiff };
};

const getTime = ({
    format,
    finishText,
    deadline,
}: {
    format: TimeFormatsEnum;
    finishText: string;
    deadline: string | Date;
}): string => {
    const { days, hours, minutes, seconds, timestampDiff } = getTimeToDeadline(
        deadline,
        format === TimeFormatsEnum.DAYS_FULL,
    );

    if (format === TimeFormatsEnum.DAYS_FULL) {
        return formatsMap[format]({
            days: Math.abs(days ?? 0),
            hours: Math.abs(hours),
            minutes: Math.abs(minutes),
            seconds: Math.abs(seconds),
            timestampDiff: Math.abs(timestampDiff),
        });
    }

    if (timestampDiff < 0) {
        return finishText;
    }

    return formatsMap[format]({ days, hours, minutes, seconds, timestampDiff });
};

export default getTime;
