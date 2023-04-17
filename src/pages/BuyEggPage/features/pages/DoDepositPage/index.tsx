import { useCallback, VFC, useRef } from 'react';
import { useSelector } from 'react-redux';
import { Trans, useTranslation } from 'react-i18next';

import { getAssetID } from '$shared/domain/constants';
import DECIMALS from '$shared/domain/decimals';
import { roundAmount } from '$shared/domain/amounts';

import { IPaymentLogStatus } from '$/services/api/buy-eggs';
import { authAddressSelector } from '$/store/selectors';
import { useCreateDeposit } from '$/hooks/deposits/useDepositsList';
import { IPaymentLog } from '$/services/api/buy-eggs/types';
import Text from '$/components/common/Text';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import { DEPOSIT_USDT_URL } from '$/constants';

import Page from '../../components/Page';
import CopyBox from '../../components/CopyBox';
import { useBuyWithCrypto } from '../../context';
import { BuyCryptoStepsEnum } from '../../types';
import { useTransferAddress } from '../../hooks';
import st from './DoDepositPage.module.scss';

interface Props {
    onAcceptTransfer?: (newDeposits?: IPaymentLog[]) => void;
}

const DoDepositPage: VFC<Props> = ({ onAcceptTransfer }) => {
    const { t } = useTranslation();
    const timeStart = useRef(Date.now());
    const address = useSelector(authAddressSelector);
    const { mutate: createDeposit } = useCreateDeposit(onAcceptTransfer);
    const { exchangeData, setCurrentStep, missingAmount, setDepositTimeStart } = useBuyWithCrypto();
    const { cryptoType } = exchangeData;
    const { pending, data, error } = useTransferAddress(cryptoType);

    const goBack = useCallback(() => setCurrentStep(BuyCryptoStepsEnum.SET_EXCHANGE_DATA), [setCurrentStep]);
    const handleTransfer = useCallback(async () => {
        createDeposit({
            timeStart: timeStart.current,
            address,
            price: roundAmount(missingAmount * DECIMALS[cryptoType], cryptoType),
            currency: getAssetID(cryptoType),
            status: IPaymentLogStatus.fundsSent,
        });

        setCurrentStep(BuyCryptoStepsEnum.EXPECTATION);
        setDepositTimeStart(timeStart.current);
    }, [address, createDeposit, cryptoType, missingAmount, setCurrentStep, setDepositTimeStart]);

    return (
        <Page goBack={goBack} title={t('buy_egg.steps.transfer.title', { cryptoType })}>
            <Text as="p" className={st.text}>
                <Trans
                    i18nKey="buy_egg.steps.transfer.text"
                    components={{
                        yellow: <Text color="darkYellow" />,
                        grayWhite: <Text color="grayWhite" />,
                        turquoise: <Text color="turquoise" />,
                    }}
                    values={{
                        missingAmount,
                        cryptoType,
                        network: pending && !error ? '...' : data.network,
                        correction: data.network === 'Binance Smart Chain' ? ' (BEP20)' : '',
                    }}
                />
            </Text>

            <CopyBox pending={pending} value={pending ? '' : data.address} error={error} />

            <ul className={st.list}>
                {cryptoType === 'USDT' && (
                    <li className={st.item}>
                        <Trans i18nKey="buy_egg.steps.transfer.another_network.text" />
                        &nbsp;
                        <ExternalLink href={DEPOSIT_USDT_URL} className={st.external}>
                            <Trans i18nKey="buy_egg.steps.transfer.another_network.link" />
                        </ExternalLink>
                    </li>
                )}

                {Boolean(data.depositLimits.min) && (
                    <li className={st.item}>
                        <Trans
                            i18nKey="buy_egg.steps.transfer.items.0"
                            components={{ green: <Text color="green" /> }}
                            values={{ cryptoType, min: data.depositLimits.min }}
                        />
                    </li>
                )}

                <li className={st.item}>
                    <Trans
                        i18nKey="buy_egg.steps.transfer.items.1"
                        components={{ yellow: <Text color="darkYellow" /> }}
                        values={{ cryptoType }}
                    />
                </li>

                <li className={st.item}>
                    <Trans
                        i18nKey="buy_egg.steps.transfer.items.2"
                        components={{ red: <Text color="red" /> }}
                        values={{ cryptoType }}
                    />
                </li>

                <li className={st.item}>
                    <Trans
                        i18nKey="buy_egg.steps.transfer.items.3"
                        components={{ yellow: <Text color="darkYellow" /> }}
                    />
                </li>
            </ul>

            <Button
                fluid
                size="big"
                className={st.button}
                onClick={handleTransfer}
                disabled={pending || Boolean(error)}
            >
                <Trans i18nKey="buy_egg.steps.transfer.button" />
            </Button>
        </Page>
    );
};

export default DoDepositPage;
