import { SwalType } from '$/components/common/SwalWrapper/interface';
import openSwalWrapper from '$/components/common/SwalWrapper/SwalWrapper';
import { ROUTES } from '$/constants';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';
import { toEggs } from '$shared/domain/amounts';
import { AnimalType } from '$shared/types/animals';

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
    const rebirthSpentCoupons = toEggs(duckRebirthPrice - discountedPrice);
    const rebirthButtonTextParams = {
        rebirthPrice,
        rebirthSpentCoupons,
    };

    const rebirthButtonText =
        rebirthSpentCoupons === 0
            ? t('rebirth_tab.buttons.duck.btn_text_full_price', rebirthButtonTextParams)
            : t('rebirth_tab.buttons.duck.btn_text', rebirthButtonTextParams);

    const confirmed = await openSwalWrapper(SwalType.Simple, {
        title: t('main_tab.actions.are_you_sure'),
        icon: 'warning',
        confirmButtonText: rebirthButtonText,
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
            discountedPrice,
            secondRebirthPrice as integer,
            thirdRebirthPrice as integer,
            extraFee as integer,
            AnimalType.DUCKS,
        );

        await waitForTransaction();
        navigate(generatePath(ROUTES.REBIRTH_DUCK, { nftId: assetId }));
    } catch (e) {
        transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
    }
};

export default handleReborn;
