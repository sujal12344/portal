import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { getAssetID } from '$shared/domain/constants';

import { authAddressSelector } from '$/store/selectors';
import pricesBalanceService from '$/services/api/prices-and-balance';
import { useSwitch } from '$/hooks/react';

import type { Option } from '../../components/Converter/CryptoDropdown';

// eslint-disable-next-line import/prefer-default-export
export const useConverterOptions = (): { pending: boolean; options: Option[] } => {
    const authAddress = useSelector(authAddressSelector);
    const [pending, turnPendingOn, turnPendingOff] = useSwitch(false);
    const [options, setOptions] = useState<Option[]>([]);

    useEffect(() => {
        turnPendingOn();
        pricesBalanceService
            .getUserTokensBalance(authAddress)
            .then((balances) => {
                setOptions(
                    balances
                        .filter(({ assetId }) => assetId !== getAssetID('EGG'))
                        .map(({ assetId, title, balance, cover }) => ({
                            assetId,
                            type: title,
                            balance,
                            cover,
                        })),
                );
            })
            .finally(turnPendingOff);
    }, [authAddress, turnPendingOff, turnPendingOn]);

    return { pending, options };
};
