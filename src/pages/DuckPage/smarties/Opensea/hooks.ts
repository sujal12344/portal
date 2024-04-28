import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { sleep } from '$shared/utils';

import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { checkEthereumAddress } from '$/services/ethereum/utils';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { authTypeSelector } from '$/store/selectors';

interface Props {
    assetId: assetId;
    disabled: boolean;
    openseaAddress: string;
    setOpenseaAddressInvalidState: (state: boolean) => void;
    onTradeSendStart?: () => void;
    onTradeSendSuccess?: () => void;
    onTradeSendEnd?: () => void;
}

const validate = ({ openseaAddress }: { openseaAddress: string }) => ({
    openseaAddressInvalid: !openseaAddress || !checkEthereumAddress(openseaAddress),
});

const useSendToOpensea = ({
    assetId,
    disabled,
    openseaAddress,
    setOpenseaAddressInvalidState,
    onTradeSendStart,
    onTradeSendSuccess,
    onTradeSendEnd,
}: Props): (() => Promise<void>) => {
    const { t } = useTranslation();
    const authType = useSelector(authTypeSelector);

    return useEffectiveCallback(async () => {
        if (disabled) return;

        const { openseaAddressInvalid } = validate({ openseaAddress });

        if (openseaAddressInvalid) {
            setOpenseaAddressInvalidState(openseaAddressInvalid);
            return;
        }

        onTradeSendStart?.();

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.sendToOpensea,
                authType,
                assetId,
                openseaAddress,
            );

            await waitForTransaction();
            await sleep(2000);

            onTradeSendSuccess?.();
            showSuccessMessage(t, 'duckpage.opensea.started');
        } catch (e) {
            const error = e as Error;
            showErrorMessage(t, error.message.toString());
        }
        onTradeSendEnd?.();
    });
};

export default useSendToOpensea;
