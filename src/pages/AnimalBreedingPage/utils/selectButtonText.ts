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
    // Determine the asset type based on whether coupons are being used
    const assetType = spentCoupons > 0 ? 'vEGG' : 'EGG';

    // Calculate the payment amount to display
    // If coupons cover the full cost, show the coupon amount
    // If coupons cover partial cost, show the remaining EGG cost
    // If no coupons, show the discounted price
    let singlePaymentType: integer;
    if (spentCoupons > 0) {
        if (spentCoupons >= originalPrice) {
            // Coupons cover the full cost, show the original price in vEGG
            singlePaymentType = originalPrice;
        } else {
            // Coupons cover partial cost, show remaining EGG cost
            singlePaymentType = discountedPrice;
        }
    } else {
        // No coupons, show discounted price in EGG
        singlePaymentType = discountedPrice;
    }

    let buttonText;
    if (path === 'ducks') {
        if (secondPayment) {
            // For Ducks with SPICE requirement
            if (spentCoupons > 0 && spentCoupons >= originalPrice) {
                // Full vEGG payment + SPICE
                buttonText = t('components.breed_button.two_payments', {
                    firstPayment: fixFloatRoundUp(originalPrice, { maxDecimals: 4 }),
                    secondPayment: fixFloatRoundUp(secondPayment, { maxDecimals: 4 }),
                    assetType: 'vEGG',
                    secondAssetType: 'SPICE',
                });
            } else if (spentCoupons > 0) {
                buttonText = t('components.breed_button.three_payments', {
                    firstPayment: fixFloatRoundUp(spentCoupons, { maxDecimals: 4 }),
                    secondPayment: fixFloatRoundUp(discountedPrice, { maxDecimals: 4 }),
                    assetType: 'vEGG',
                    secondAssetType: 'EGG',
                    thirdPayment: secondPayment,
                    thirdAssetType: 'SPICE',
                });
            } else {
                // Full EGG payment + SPICE
                buttonText = t('components.breed_button.two_payments', {
                    firstPayment: fixFloatRoundUp(discountedPrice, { maxDecimals: 4 }),
                    secondPayment: fixFloatRoundUp(secondPayment, { maxDecimals: 4 }),
                    assetType: 'EGG',
                    secondAssetType: 'SPICE',
                });
            }
        } else {
            // For Ducks without SPICE requirement
            buttonText = t('components.breed_button.single_payment', {
                payment: fixFloatRoundUp(singlePaymentType, { maxDecimals: 4 }),
                assetType,
            });
        }
    } else if (spentCoupons > 0) {
        // For other animals with vEGG
        if (spentCoupons >= originalPrice) {
            // Full vEGG payment
            buttonText = t('components.breed_button.single_payment', {
                payment: fixFloatRoundUp(originalPrice, { maxDecimals: 4 }),
                assetType: 'vEGG',
            });
        } else {
            // Partial vEGG payment + remaining EGG
            buttonText = t('components.breed_button.two_payments', {
                firstPayment: fixFloatRoundUp(spentCoupons, { maxDecimals: 4 }),
                secondPayment: fixFloatRoundUp(discountedPrice, { maxDecimals: 4 }),
                assetType: 'vEGG',
                secondAssetType: 'EGG',
            });
        }
    } else {
        // For other animals without vEGG
        buttonText = t('components.breed_button.single_payment', {
            payment: fixFloatRoundUp(singlePaymentType, { maxDecimals: 4 }),
            assetType: 'EGG',
        });
    }
    return buttonText;
};

export default selectButtonText;
