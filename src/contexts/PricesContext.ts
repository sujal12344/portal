import { createContext } from 'react';

export interface PricesContextType {
    'EGG/USDT': number;
    'WAVES/USDT': number;
    'WAVES/EGG': number;
}

const PricesContext = createContext<PricesContextType>({
    'EGG/USDT': 0,
    'WAVES/USDT': 0,
    'WAVES/EGG': 0,
});

export default PricesContext;
