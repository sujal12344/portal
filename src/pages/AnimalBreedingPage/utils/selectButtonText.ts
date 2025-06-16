import { TFunction } from 'react-i18next';

import { fixFloatRoundUp } from '$/utils/formatNumber';

const selectButtonText = (
    t: TFunction<'translation', undefined>,
    discountedPrice: integer,
    spentCoupons: integer,
    originalPrice: integer,
    path: string,
    secondPayment?: integer,
): string => {
    const assetType = spentCoupons === originalPrice ? 'vEGG' : 'EGG';

    const singlePaymentType = !spentCoupons && discountedPrice ? discountedPrice : (spentCoupons as integer);

    let buttonText;
    if (path === 'ducks') {
        if (
            secondPayment &&
            (discountedPrice === originalPrice ||
                (typeof spentCoupons !== 'undefined' && spentCoupons === originalPrice))
        ) {
            buttonText = t('breeding.breed_button.two_payments', {
                firstPayment: fixFloatRoundUp(Math.max(discountedPrice, spentCoupons) as integer, { maxDecimals: 4 }),
                secondPayment: fixFloatRoundUp(secondPayment as integer, { maxDecimals: 4 }),
                assetType,
                secondAssetType: 'SPICE',
            });
        } else {
            buttonText = t('breeding.breed_button.three_payments', {
                firstPayment: fixFloatRoundUp(discountedPrice as integer, { maxDecimals: 4 }),
                secondPayment: fixFloatRoundUp(spentCoupons as integer, { maxDecimals: 4 }),
                assetType,
                secondAssetType: spentCoupons === 0 ? 'EGG' : 'vEGG',
                thirdPayment: secondPayment,
                thirdAssetType: 'SPICE',
            });
        }
    } else if (discountedPrice === 0 || (typeof spentCoupons !== 'undefined' && spentCoupons === 0)) {
        buttonText = t('breeding.breed_button.single_payment', {
            payment: fixFloatRoundUp(singlePaymentType, { maxDecimals: 4 }),
            assetType,
        });
    } else {
        buttonText = t('breeding.breed_button.two_payments', {
            firstPayment: fixFloatRoundUp(discountedPrice as integer, { maxDecimals: 4 }),
            secondPayment: fixFloatRoundUp(spentCoupons as integer, { maxDecimals: 4 }),
            assetType,
            secondAssetType: spentCoupons === 0 ? 'EGG' : 'vEGG',
        });
    }
    return buttonText;
};

export default selectButtonText;
