import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useNavigate } from 'react-router-dom';

import { toEggs } from '$shared/domain/amounts';

import ducklingIcon from '$/assets/svg/duckling.svg';
import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { fixFloatRoundUp } from '$/utils/formatNumber';

import st from './HatchDuckPage.module.scss';

const BuyDuckling = (): JSX.Element => {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const { data: ducklingInitialPrice } = useOracleStaticValue('ducklingPrice');
    const { discountedPrice: ducklingPrice, spentCoupons } = useDiscountedPrice(ducklingInitialPrice);
    const ducklingSpentCoupons = toEggs(spentCoupons as integer);
    const navigate = useNavigate();
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const buyDuckling = useEffectiveCallback(async () => {
        if (ducklingPrice == null) {
            showErrorMessage(t, `Duckling's price doesn't found`);
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyDuckling,
                authType,
                ducklingPrice,
                extraFee,
            );
            await waitForTransaction();
            showSuccessMessage(t, 'ducklings.hatch_success');
            navigate(generatePath(ROUTES.DUCKLINGS, { address: userAddress, tab: 'all', page: '1' }), {
                replace: true,
            });
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <div className={st.buttonsContainer}>
            {ducklingPrice != null ? (
                <Button
                    fluid
                    className={st.button}
                    color="yellow"
                    type="icon-rounded"
                    onClick={buyDuckling}
                    startIcon={<img src={ducklingIcon} alt="duckling" className={st.icon} />}
                >
                    <span className={st.textButton} style={ducklingPrice !== 0 ? { fontSize: 15 } : {}}>
                        {ducklingPrice === 0
                            ? t('hatch_duckling.buy_free', { ducklingSpentCoupons })
                            : t('hatch_duckling.buy', {
                                  price: fixFloatRoundUp(toEggs(ducklingPrice), { maxDecimals: 4 }),
                                  ducklingSpentCoupons: fixFloatRoundUp(ducklingSpentCoupons, { maxDecimals: 4 }),
                              })}
                    </span>
                </Button>
            ) : (
                'Error: duckling price is not defined'
            )}
            <Button
                className={st.ducklingOverview}
                color="darkGray"
                onClick={() => navigate(`/portfolio/${userAddress}/ducklings/all/1`, { replace: true })}
            >
                {t('hatch_duckling.duckling_overview')}
            </Button>
        </div>
    );
};

export default BuyDuckling;
