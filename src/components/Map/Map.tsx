import React, { ReactNode, useEffect, useMemo, useState } from 'react';

import { MapController, mapLoader } from '$/services/maps';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';

import { MapProvider } from './MapProvider';
import './Map.css';

interface Props {
    height?: number | string;
    width?: number | string;
    fullHeight?: boolean;
    children?: ReactNode | ReactNode[];
    onLoaded?: () => void;
}

const Map = ({ children, fullHeight, height, width, onLoaded }: Props): JSX.Element => {
    const [ref, setRef] = useState<HTMLDivElement | null>(null);
    const [isLoaded, setIsLoaded] = useState<boolean>(false);
    const [isRendered, setIsRendered] = useState<boolean>(false);
    const { isLoading: isFeatureLoading } = useFeatureFlag('HALLOWEEN_ENABLED', { withLoading: true });
    const { value: theme } = useHuntTheme();
    const mapController = useMemo(
        () =>
            ref && isLoaded && !isFeatureLoading
                ? new MapController(ref, { theme: theme === 'halloween' ? 'HUNT_DARK_HALLOWEEN' : 'HUNT_DARK' })
                : null,
        [ref, theme, isLoaded, isFeatureLoading],
    );

    useEffect(() => {
        mapLoader().then(() => {
            setIsLoaded(true);
        });
    }, []);

    useEffect(() => {
        if (mapController) {
            mapController.render().then(() => {
                setIsRendered(true);
                onLoaded?.();
            });
        }
    }, [onLoaded, mapController]);

    return (
        <MapProvider value={{ mapController }}>
            <div ref={setRef} className={fullHeight ? 'gm-full' : ''} style={{ height, width }}>
                {isRendered && children}
            </div>
        </MapProvider>
    );
};

export default Map;
