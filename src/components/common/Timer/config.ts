import { Time, TimeFormatsEnum } from './types';

const maybeAddZero = (value: number): string => (value < 10 ? `0${value}` : String(value));

const formatHhMmSsWithSpaces = ({ hours, minutes, seconds }: Time): string =>
    `${maybeAddZero(hours)} : ${maybeAddZero(minutes)} : ${maybeAddZero(seconds)}`;

const formatHhMmSs = ({ hours, minutes, seconds }: Time): string =>
    `${maybeAddZero(hours)}:${maybeAddZero(minutes)}:${maybeAddZero(seconds)}`;

const formatMmSs = ({ minutes, seconds }: Time): string => `${maybeAddZero(minutes)}:${maybeAddZero(seconds)}`;

const formatDaysFull = ({ days, hours, minutes, seconds }: Time): string =>
    `${days} Days ${hours}h ${minutes}m ${seconds}s`;

const formatsMap = {
    [TimeFormatsEnum.HH__MM__SS]: formatHhMmSsWithSpaces,
    [TimeFormatsEnum.HH_MM_SS]: formatHhMmSs,
    [TimeFormatsEnum.MM_SS]: formatMmSs,
    [TimeFormatsEnum.DAYS_FULL]: formatDaysFull,
};

export default formatsMap;
