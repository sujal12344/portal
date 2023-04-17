import { useEffect, useState, RefObject } from 'react';

import { createObserver } from '$/browser/intersectionObserver';

import GradientSectionEnum from './config';

interface GradientObserverProps {
    farmsRef: RefObject<HTMLDivElement>;
    communityRef: RefObject<HTMLDivElement>;
    duckEmpireRef: RefObject<HTMLDivElement>;
    playAndEarnRef: RefObject<HTMLDivElement>;
    raiseDucklingRef: RefObject<HTMLDivElement>;
}

const useGradientObserver = ({
    farmsRef,
    communityRef,
    duckEmpireRef,
    playAndEarnRef,
    raiseDucklingRef,
}: GradientObserverProps): GradientSectionEnum => {
    const [activeSection, setActiveSection] = useState(GradientSectionEnum.DUCK_EMPIRE);

    useEffect(() => {
        let observer;
        const farms = farmsRef.current;
        const community = communityRef.current;
        const duckEmpire = duckEmpireRef.current;
        const playAndEarn = playAndEarnRef.current;
        const raiseDuckling = raiseDucklingRef.current;

        if (duckEmpire) {
            const handleIntersect = (entries) => {
                entries.forEach(({ target, isIntersecting }) => {
                    if (isIntersecting) {
                        setActiveSection(target.id);
                    }
                });
            };
            observer = createObserver({ options: { threshold: 0.5 }, handleIntersect });
            observer.observe(farms);
            observer.observe(community);
            observer.observe(duckEmpire);
            observer.observe(playAndEarn);
            observer.observe(raiseDuckling);
        }

        return () => {
            observer?.unobserve(farms);
            observer?.unobserve(community);
            observer?.unobserve(duckEmpire);
            observer?.unobserve(playAndEarn);
            observer?.unobserve(raiseDuckling);
        };
    }, [communityRef, duckEmpireRef, farmsRef, playAndEarnRef, raiseDucklingRef]);

    return activeSection;
};

export default useGradientObserver;
