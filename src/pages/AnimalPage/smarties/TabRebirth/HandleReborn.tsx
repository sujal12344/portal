import { ROUTES } from '$/constants';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { toEggs } from '$shared/domain/amounts';
import { AnimalType } from '$shared/types/animals';
import { selectRebirthButtonText } from '../../config';
import { SwalType } from '$/components/common/SwalWrapper/interface';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';

const handleReborn = async ({
    navigate,
    generatePath,
    t,
    authType,
    extraFee,
    assetId,
    animal,
    showWavesPrice,
    firstRebirthPrice,
    secondRebirthPrice,
    discountedPrice,
    spentCoupons,
}) => {
    if (!assetId) {
        return;
    }

    const rebirthButtonText = `rebirth_tab.buttons.${selectRebirthButtonText(animal, { discountedPrice, spentCoupons })}`;

    const rebirthButtonParams = {
        showWavesPrice,
        rebirthPrice: toEggs(firstRebirthPrice as integer),
        showSpicePrice: toEggs(secondRebirthPrice as integer),
    };

    // if rebirth uses EGG, then can we use coupon for discount, else not
    // currently only Turtles use EGG(Expecting Ducks since, for Ducks we have separate page)
    if (animal === AnimalType.TURTLES) {
        rebirthButtonParams['rebirthPrice'] = toEggs(discountedPrice);
        rebirthButtonParams['rebirthSpentCoupons'] = toEggs(spentCoupons);
    }

    const confirmed = await openSwalWrapper(SwalType.Simple, {
        title: t('main_tab.actions.are_you_sure'),
        icon: 'warning',
        confirmButtonText: t(rebirthButtonText, rebirthButtonParams),
        showCancelButton: true,
        cancelButtonText: t('common.cancel'),
        customClass: {
            cancelButton: 'bg-danger',
        },
    });

    if (!confirmed?.isConfirmed) return;

    try {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.initRebirth,
            authType,
            assetId,
            firstRebirthPrice as integer,
            secondRebirthPrice as integer,
            discountedPrice as integer,
            extraFee as integer,
            animal,
        );

        await waitForTransaction();
        navigate(generatePath(ROUTES[`REBIRTH_${animal}`], { nftId: assetId }));
    } catch (e) {
        transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
    }
};

export default handleReborn;
