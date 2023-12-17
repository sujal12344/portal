import { useSetRecoilState } from 'recoil';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';

import { RopeStatusEnum } from '$shared/types/hunt';
import { toEggsInt } from '$shared/domain/amounts';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { ropedEggAtom } from '$/pages/DuckHuntMapPage/state';
import { calculateRopePrice } from '$/utils/calculateRopePrice';
import useAppConfig from '$/hooks/useAppConfig';

import useRopeEggPriceWithSignature from './useRopeEggPriceWithSignature';
import useSelectedEgg from './useSelectedEgg';
import useDistanceFromUser from '../geolocations/useDistanceFromUser';
import useDiscountedPrice from '../balances/useDiscountedPrice';
import useUserRange from './useUserRange';

const useRopeEgg = (): {
    ropeEgg: () => void;
    isRopeEnabled: boolean;
    ropeStatus: RopeStatusEnum | undefined;
    ropePrice: number | undefined;
} => {
    const [selectedEgg] = useSelectedEgg();
    const { ropePrice = 0, ropeStatus, id: eggId } = selectedEgg ?? {};
    const { authType, userAddress } = useAuth();
    const { t } = useTranslation();
    const { location: [lng, lat] = [0, 0] } = selectedEgg ?? {};
    const { distance } = useDistanceFromUser({ lng, lat });
    const setRopedEgg = useSetRecoilState(ropedEggAtom);
    const isRopeEnabled = useFeatureFlag('ROPE_ENABLED');
    const { refetch } = useRopeEggPriceWithSignature({ address: userAddress, eggId }, { deferred: true });
    const locationApproximation = useUserRange();
    const ropeMaxDistance = useAppConfig('DUCK_HUNT', 'ROPE_MAX_DISTANCE');
    const ropeMaxPrice = useAppConfig('DUCK_HUNT', 'ROPE_MAX_PRICE');
    const { discountedPrice } = useDiscountedPrice(toEggsInt(ropePrice / 2));

    const price = useMemo(
        () =>
            calculateRopePrice(distance, {
                ropeMinDistance: locationApproximation.data?.range,
                ropeMaxDistance,
                ropeMaxPrice,
            }),
        [distance, locationApproximation, ropeMaxDistance, ropeMaxPrice],
    );

    const ropeEgg = useEffectiveCallback(async () => {
        try {
            if (!eggId || !ropePrice || !selectedEgg) {
                return;
            }
            const {
                data: serverSignatureResponse = {
                    signature: '',
                    ropePrice: 0,
                    ropeStatus: RopeStatusEnum.NotAvailable,
                    distance: 0,
                },
            } = await refetch();

            if (![RopeStatusEnum.Available, RopeStatusEnum.Roped].includes(serverSignatureResponse.ropeStatus)) {
                return;
            }

            // Don't invoke auth service is egg already roped
            if (serverSignatureResponse.ropeStatus === RopeStatusEnum.Available) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.ropeEgg,
                    authType,
                    eggId,
                    serverSignatureResponse.ropePrice,
                    serverSignatureResponse.distance,
                    serverSignatureResponse.signature,
                    discountedPrice,
                );
                await waitForTransaction();
            }

            setRopedEgg(selectedEgg);
            showSuccessMessage(t, 'Egg roped successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return { ropeEgg, isRopeEnabled, ropeStatus, ropePrice: price };
};

export default useRopeEgg;
