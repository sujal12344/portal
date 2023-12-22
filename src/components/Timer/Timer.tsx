import { FC, useEffect, useState } from 'react';

const Timer: FC = () => {
    const [counter, setCounter] = useState(120);

    useEffect(() => {
        const timeoutId = setTimeout(() => setCounter(counter - 1), 1000);

        return () => clearTimeout(timeoutId);
    }, [counter]);

    return (
        <h1 className="mt-5 text-center" style={{ fontSize: '5rem' }}>
            ~{Math.floor(counter / 60)}:{String(counter % 60).padStart(2, '0')}
        </h1>
    );
};

export default Timer;
