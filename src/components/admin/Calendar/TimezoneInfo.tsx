import { useEffect, useState } from 'react';
import { getTimezoneInfo } from '$/utils/timezone';

const TimezoneInfo = () => {
    const [timezoneInfo, setTimezoneInfo] = useState<{
        calendarTZ: string;
        userTZ: string;
        timeDiff: string;
        offset: string;
    } | null>(null);

    useEffect(() => {
        setTimezoneInfo(getTimezoneInfo());
    }, []);

    if (!timezoneInfo) return null;

    return (
        <div
            className="timezone-info"
            style={{
                fontSize: '0.8rem',
                color: '#666',
                margin: '10px 0',
                textAlign: 'center',
                backgroundColor: '#f5f5f5',
                padding: '5px 10px',
                borderRadius: '4px',
                borderLeft: `3px solid #4CAF50`,
            }}
        >
            Calendar timezone: <strong>{timezoneInfo.calendarTZ}</strong> ({timezoneInfo.offset})
            <span style={{ margin: '0 5px' }}>•</span>
            Your timezone: <strong>{timezoneInfo.userTZ}</strong>
            <span style={{ margin: '0 5px' }}>•</span>
            Calendar is {timezoneInfo.timeDiff} your time
        </div>
    );
};

export default TimezoneInfo;
