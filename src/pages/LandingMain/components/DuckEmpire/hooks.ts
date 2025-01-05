import { RefObject, useEffect, useState } from 'react';

import { createObserver } from '$/browser/intersectionObserver';
import useWindowSize from '$/hooks/useWindowSize';

interface UseStrategiesObserver {
    (strategiesRef: RefObject<HTMLDivElement>): boolean;
}

// eslint-disable-next-line import/prefer-default-export
export const useStrategiesObserver: UseStrategiesObserver = (strategiesRef) => {
    const [isIntoView, setIsIntoView] = useState(false);
    const { width } = useWindowSize();
    const isMobile = width < 768;

    useEffect(() => {
        let observer;
        const strategies = strategiesRef.current;

        if (isMobile) {
            setIsIntoView(true);
            return;
        }

        if (strategies) {
            const handleIntersect = (entries) => {
                entries.forEach(({ isIntersecting }) => {
                    if (isIntersecting) {
                        setIsIntoView(true);
                    }
                });
            };
            observer = createObserver({ options: { threshold: 1 }, handleIntersect });
            observer.observe(strategies);
        }

        return () => {
            observer?.unobserve(strategies);
        };
    }, [isMobile, strategiesRef]);

    return isIntoView;
};
