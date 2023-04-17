import { createContext, useContext } from 'react';

import type { IMapController } from '$/services/maps';

interface IMapContext {
    mapController: IMapController | null;
}

const MapContext = createContext<IMapContext>({
    mapController: null,
});

export const useMapContext = (): IMapContext => useContext(MapContext);

export const { Provider: MapProvider } = MapContext;
