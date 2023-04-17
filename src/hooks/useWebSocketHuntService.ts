import { createContext, useContext } from 'react';

import type { HuntDuck, HuntEgg } from '$shared/types';

import HuntWebSocketService from '$/services/HuntWebSocketService';

interface IHuntWebSocketServiceContext {
    service: HuntWebSocketService | null;
    ducks: HuntDuck[];
    eggs: HuntEgg[];
}

const HuntServiceContext = createContext<IHuntWebSocketServiceContext>({
    service: null,
    ducks: [],
    eggs: [],
});

const useWebSocketHuntService = (): IHuntWebSocketServiceContext => useContext(HuntServiceContext);

export const HuntServiceContextProvider = HuntServiceContext.Provider;

export default useWebSocketHuntService;
