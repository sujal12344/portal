import { useCallback, VFC } from 'react';
import cn from 'classnames';
import { useSelector } from 'react-redux';
import { Trans } from 'react-i18next';

import { ASSETS_BIMAP } from '$shared/domain/constants';
import { roundAmount } from '$shared/domain/amounts';
import DECIMALS from '$shared/domain/decimals';

import Text from '$/components/common/Text';
import Button from '$/components/common/Button';
import { useUpdateDeposit } from '$/hooks/deposits/useDepositsList';
import { authAddressSelector } from '$/store/selectors';
import { IPaymentLogStatus } from '$/services/api/buy-eggs';

import Page from '../../components/Page';
import { useBuyWithCrypto } from '../../context';
import { BuyCryptoStepsEnum } from '../../types';
import st from './ReceivedPage.module.scss';

interface Props {
    onBuy?: () => void;
    onFinish?: () => void;
}

const ReceivedPage: VFC<Props> = ({ onBuy, onFinish }) => {
    const address = useSelector(authAddressSelector);
    const { exchangeData, missingAmount, receivedAmount, setCurrentStep, depositTimeStart, setDefaultData } =
        useBuyWithCrypto();
    const { mutate: updateDepositAndBuy } = useUpdateDeposit(onBuy);
    const { mutate: updateDepositAndFinish } = useUpdateDeposit(onFinish);
    const { cryptoType } = exchangeData;

    const handleBuy = useCallback(() => {
        updateDepositAndBuy({
            currency: ASSETS_BIMAP.getByKey(exchangeData.cryptoType) ?? '',
            timeStart: depositTimeStart,
            price: missingAmount,
            address,
            status: IPaymentLogStatus.inactiveDeposit,
        });

        setDefaultData();
        setCurrentStep(BuyCryptoStepsEnum.SET_EXCHANGE_DATA);
    }, [address, depositTimeStart, exchangeData, missingAmount, setCurrentStep, setDefaultData, updateDepositAndBuy]);

    const handleFinish = useCallback(() => {
        updateDepositAndFinish({
            currency: ASSETS_BIMAP.getByKey(exchangeData.cryptoType) ?? '',
            timeStart: depositTimeStart,
            price: missingAmount,
            address,
            status: IPaymentLogStatus.inactiveDeposit,
        });

        setCurrentStep(BuyCryptoStepsEnum.SET_EXCHANGE_DATA);
    }, [address, depositTimeStart, exchangeData, missingAmount, setCurrentStep, updateDepositAndFinish]);

    return (
        <Page
            title={
                <Trans
                    i18nKey="buy_egg.steps.received.title"
                    values={{
                        cryptoType,
                        receivedAmount: roundAmount(receivedAmount / DECIMALS[cryptoType], cryptoType),
                    }}
                    components={{ green: <Text color="green" /> }}
                />
            }
        >
            <Button fluid className={st.button} size="big" onClick={handleBuy}>
                <Trans i18nKey="buy_egg.steps.received.buttons.buy" values={{ cryptoType }} />
            </Button>

            <Button fluid className={cn(st.button, st.finish)} size="big" onClick={handleFinish}>
                <Trans i18nKey="buy_egg.steps.received.buttons.finish" />
            </Button>
        </Page>
    );
};

export default ReceivedPage;
