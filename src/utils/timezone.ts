import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

// Export the calendar's timezone constant
export const CALENDAR_TIMEZONE = 'UTC';

export const formatInCalendarTZ = (date: string | Date, format: string): string => {
    return dayjs.tz(date, CALENDAR_TIMEZONE).format(format);
};

export const getTimezoneInfo = () => {
    const userTZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const userOffset = dayjs().utcOffset();
    const calendarOffset = dayjs().tz(CALENDAR_TIMEZONE).utcOffset();
    const diffMinutes = calendarOffset - userOffset;
    const diffHours = Math.abs(Math.round(diffMinutes / 60));

    let timeDiff = 'same as your timezone';
    if (diffMinutes > 0) {
        timeDiff = `${diffHours} hour${diffHours !== 1 ? 's' : ''} ahead`;
    } else if (diffMinutes < 0) {
        timeDiff = `${diffHours} hour${diffHours !== 1 ? 's' : ''} behind`;
    }

    return {
        calendarTZ: CALENDAR_TIMEZONE,
        userTZ,
        timeDiff,
        offset: `UTC${dayjs().tz(CALENDAR_TIMEZONE).format('Z')}`,
    };
};

export default {
    CALENDAR_TIMEZONE,
    formatInCalendarTZ,
    getTimezoneInfo,
};
