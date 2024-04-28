import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';

import { sleep } from '$shared/utils';

import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useOpenseaDuck from '$/hooks/opensea/useOpenseaDuck';
import { openseaBridgeService } from '$/services/ethereum';
import { showErrorMessage, showInfoMessage, showSuccessMessage } from '$/services/utils';
import { authAddressSelector } from '$/store/selectors';

interface Props {
    assetId: assetId;
    disabled: boolean;
    onTradeSendStart?: () => void;
    onTradeSendSuccess?: () => void;
    onTradeSendEnd?: () => void;
}

const useUnlockFromOpensea = ({
    assetId,
    disabled,
    onTradeSendStart,
    onTradeSendSuccess,
    onTradeSendEnd,
}: Props): (() => Promise<void>) => {
    const { t } = useTranslation();
    const userAddress = useSelector(authAddressSelector);
    const { data: nft } = useOpenseaDuck(assetId);

    return useEffectiveCallback(async () => {
        if (disabled) {
            return;
        }

        try {
            if (nft?.ethTokenId == null) {
                throw new Error(`Can't get ethereum token ID. Please contact support with this issue`);
            }

            onTradeSendStart?.();

            const { approve, send } = await openseaBridgeService.prepareUnlock(nft.ethTokenId, userAddress);

            showInfoMessage(
                t,
                'duckpage.opensea.ending',
                {},
                {
                    autoClose: false,
                },
            );

            await approve();
            await send();
            await sleep(2000);

            onTradeSendSuccess?.();
            showSuccessMessage(t, 'duckpage.opensea.ended');
        } catch (e) {
            const error = e as Error;
            showErrorMessage(t, error.message.toString());
        }
        onTradeSendEnd?.();
    });
};

export default useUnlockFromOpensea;
