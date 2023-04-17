import { createContext, useContext } from 'react';

import type { QrHuntService } from '$/services/api/qr-hunts';

interface IQrHuntContext {
    eventType: string;
    mainPage: string;
    maxQrAmount: number;
    start: Date;
    end: Date;
    service: QrHuntService | null;
}

const QrHuntContext = createContext<IQrHuntContext>({
    eventType: '',
    mainPage: '',
    maxQrAmount: 0,
    start: new Date(),
    end: new Date(),
    service: null,
});

export const useQrHuntContext = (): IQrHuntContext => useContext(QrHuntContext);

export const { Provider: QrHuntContextProvider } = QrHuntContext;
