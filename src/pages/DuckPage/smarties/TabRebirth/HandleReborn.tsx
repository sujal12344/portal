import { ROUTES } from '$/constants';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { toEggs } from '$shared/domain/amounts';
import { AnimalType } from '$shared/types/animals';
import Swal from 'sweetalert2';

const handleReborn = async ({
    navigate,
    generatePath,
    t,
    authType,
    rebirthPrice,
    secondRebirthPrice,
    thirdRebirthPrice,
    duckRebirthPrice,
    extraFee,
    assetId,
    discountedPrice,
    spentCoupons,
}) => {
    if (!assetId) {
        return;
    }
    const rebirthSpentCoupons = toEggs(duckRebirthPrice - discountedPrice); // vEGG(discounted price) = total(DuckRebirthPrice) - payablePrice //for eg. if user have 0.01 vEGG and total rebirthPrice is 0.5 EGG then user need to pay 0.49 EGG
    const rebirthButtonTextParams = {
        rebirthPrice,
        rebirthSpentCoupons,
    };

    const rebirthButtonText =
        rebirthSpentCoupons === 0
            ? t('rebirth_tab.buttons.duck.btn_text_full_price', rebirthButtonTextParams)
            : t('rebirth_tab.buttons.duck.btn_text', rebirthButtonTextParams);

    const confirmed = await Swal.fire({
        title: t('main_tab.actions.are_you_sure'),
        icon: 'warning',
        confirmButtonText: rebirthButtonText,
        showCancelButton: true,
        cancelButtonText: t('common.cancel'),
        customClass: {
            cancelButton: 'bg-danger',
        },
    });

    if (!confirmed.isConfirmed) {
        Swal.close();
        return;
    }
    try {
        const { waitForTransaction } = await transactionService.invokeAuthService(
            authService.initRebirth,
            authType,
            assetId,
            discountedPrice,
            secondRebirthPrice as integer,
            thirdRebirthPrice as integer,
            extraFee as integer,
            AnimalType.DUCKS,
        );

        await waitForTransaction();
        Swal.close();
        navigate(generatePath(ROUTES.REBIRTH_DUCK, { nftId: assetId }));
    } catch (e) {
        Swal.close();
        transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
    }
};

export default handleReborn;
