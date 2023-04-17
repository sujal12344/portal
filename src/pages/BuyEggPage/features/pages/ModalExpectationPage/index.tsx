import { useCallback, VFC } from 'react';
import { useSelector } from 'react-redux';
import { Trans } from 'react-i18next';

import { ASSETS_BIMAP } from '$shared/domain/constants';

import { authAddressSelector } from '$/store/selectors';
import { useUpdateDeposit } from '$/hooks/deposits/useDepositsList';
import { IPaymentLogStatus } from '$/services/api/buy-eggs';

import Page from '../../components/Page';
import ExpectationView from '../../views/ExpectationView';
import { useBuyWithCrypto } from '../../context';
import { useWaitForFillingBalance } from '../../hooks';
import { BuyCryptoStepsEnum } from '../../types';

interface Props {
    onInactivate?: () => void;
}

const ModalExpectationPage: VFC<Props> = ({ onInactivate }) => {
    const { exchangeData, missingAmount, depositTimeStart, setCurrentStep, setReceivedAmount } = useBuyWithCrypto();

    const handleFilling = useCallback(({ receivedAmount, cryptoType }) => {
        if (exchangeData.cryptoType === cryptoType) {
            setReceivedAmount(receivedAmount);
            setCurrentStep(BuyCryptoStepsEnum.RECEIVED);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useWaitForFillingBalance(handleFilling);

    const address = useSelector(authAddressSelector);
    const { mutate: updateDeposit } = useUpdateDeposit(onInactivate);
    const { cryptoType } = exchangeData;

    const handleInactivate = useCallback(() => {
        updateDeposit({
            currency: ASSETS_BIMAP.getByKey(exchangeData.cryptoType) ?? '',
            timeStart: depositTimeStart,
            price: missingAmount,
            address,
            status: IPaymentLogStatus.inactiveDeposit,
        });
    }, [address, depositTimeStart, exchangeData.cryptoType, missingAmount, updateDeposit]);

    return (
        <Page title={<Trans i18nKey="buy_egg.steps.transfer.title" values={{ cryptoType }} />}>
            <ExpectationView
                showMessageAboutDepositsPage
                depositTimeStart={depositTimeStart}
                onInactivate={handleInactivate}
            />
        </Page>
    );
};

export default ModalExpectationPage;
