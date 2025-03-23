import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';
import { useNavigate, useParams } from 'react-router-dom';

import { AnimalType } from '$shared/types/animals';

import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage } from '$/services/utils';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import { useOwnedByCurrentAddress } from '../../hooks';
import RebirthOutcomes from '../RebirthOutcomes/RebirthOutcomes';
import st from './TabRebirth.module.scss';
import Swal from 'sweetalert2';
import { OracleData } from '$shared/services/oracle';

type TabRebirthProps = {
    animal: AnimalType;
};

const TabRebirth: FC<TabRebirthProps> = ({ animal }: { animal: AnimalType }) => {
    const navigate = useNavigate();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { authType } = useAuth();
    const animalName = animal.toLowerCase();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);
    const { data: { assetId } = {} } = useAnimalDetailsV2(nftId || '', animal);

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const firstRebirthAssetPrice = (() => {
        if (animal === AnimalType.FELINES) return 'Pete';
        if (animal === AnimalType.EAGLES) return '';
        return 'Waves';
    })();

    const secondRebirthAssetPrice = animal === AnimalType.TURTLES ? 'Spice' : 'undefined';
    const { data: firstRebirthPrice } = useOracleStaticValue(
        `${animalName}${firstRebirthAssetPrice}RebirthPrice` as keyof OracleData,
    );
    const { data: secondRebirthPrice } = useOracleStaticValue(
        `${animalName}${secondRebirthAssetPrice}RebirthPrice` as 'turtleSpiceRebirthPrice',
    );

    const showWavesPrice = ((firstRebirthPrice as integer) || 0) / 1e8;

    const handleReborn = useEffectiveCallback(async () => {
        if (!assetId) {
            return;
        }
        const confirmed = await Swal.fire({
            title: t('common.are_you_sure'),
            icon: 'info',
            confirmButtonText: t(`${animalName}_page.rebirth_tab.btn_text`, {
                showWavesPrice,
            }),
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
                firstRebirthPrice as integer,
                secondRebirthPrice ?? (0 as integer),
                extraFee as integer,
                animal,
            );

            await waitForTransaction();
            Swal.close();
            navigate(generatePath(ROUTES[`REBIRTH_${animal}`], { nftId: assetId }));
        } catch (e) {
            Swal.close();
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <>
            <Header title={t('turtlepage.rebirth_tab.title')} className={st.title} />

            <p className={st.text}>{t(`${animalName}_page.rebirth_tab.text`)}</p>

            <RebirthOutcomes animal={animal} />
            <div className={st.burnBtn}>
                {isOwnedByCurrentAddress && (
                    <LockedIfBusy>
                        <Button fluid size="medium" onClick={handleReborn}>
                            {t(`${animalName}_page.rebirth_tab.btn_text`, {
                                showWavesPrice,
                            })}
                        </Button>
                    </LockedIfBusy>
                )}
            </div>
        </>
    );
};

export default TabRebirth;

// first price:      secondPrice:       extraFee:       finalConstant;
// ducks: null;       null;             waves
// turtles: Waves;    SPICE;            waves
// canines: Waves;    null              null
// felines: PETE      null              waves
