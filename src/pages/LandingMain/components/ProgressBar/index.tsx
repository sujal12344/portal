import React, { useEffect, useState } from 'react';

import throttle from '$/utils/throttle';

import st from './ProgressBar.module.scss';

const ProgressBar = (): JSX.Element => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            throttle(
                () => setProgress((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100),
                200,
            );
        };

        document.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            document.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return <progress className={st.progress} max="100" value={progress} />;
};

export default ProgressBar;
