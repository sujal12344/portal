import { useContext } from 'react';

import { BuyWithCryptoContext, Context } from './context';

const useBuyWithCrypto = (): Context => {
    const context = useContext(BuyWithCryptoContext);

    if (!context) {
        throw new Error('useBuyWithCrypto must be used within a BuyWithCryptoProvider');
    }

    return context;
};

export default useBuyWithCrypto;
