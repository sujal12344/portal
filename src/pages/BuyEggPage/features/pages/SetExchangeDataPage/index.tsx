import { useCallback } from 'react';

import openAnotherWebsite from '$/browser/links';
import { DEPOSIT_WAVES_URL, DEPOSIT_XTN_URL } from '$/constants';

import { useBuyWithCrypto } from '../../context';
import { BuyCryptoStepsEnum } from '../../types';
import Page from '../../components/Page';
import ConverterView from '../../views/ConverterView';
import { useHandleConvert } from '../../hooks';

const SetExchangeDataPage = (): JSX.Element => {
    const { exchangeData, setCurrentStep, missingAmount } = useBuyWithCrypto();
    const { pending, handleConvert } = useHandleConvert();
    const { cryptoType } = exchangeData;

    const handleDeposit = useCallback(() => {
        if (cryptoType === 'WAVES') {
            openAnotherWebsite(DEPOSIT_WAVES_URL);
            return;
        }

        if (cryptoType === 'XTN') {
            openAnotherWebsite(DEPOSIT_XTN_URL);
            return;
        }

        setCurrentStep(BuyCryptoStepsEnum.DO_DEPOSIT);
    }, [cryptoType, setCurrentStep]);

    return (
        <Page>
            <ConverterView
                exchangeData={exchangeData}
                missingAmount={missingAmount}
                onConvert={handleConvert}
                pendingConvert={pending}
                onDeposit={handleDeposit}
            />
        </Page>
    );
};

export default SetExchangeDataPage;
