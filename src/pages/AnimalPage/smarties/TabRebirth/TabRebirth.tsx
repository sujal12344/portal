import { FC } from 'react';
import { generatePath } from 'react-router';
import { useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import swal from '@sweetalert/with-react';

import { AnimalType } from '$shared/types/animals';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { ROUTES } from '$/constants';
import { authService } from '$/services/authentication';
import transactionService from '$/services/api/transaction';
import Button from '$/components/common/Button';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { showErrorMessage } from '$/services/utils';
import { useAnimalDetailsV2 } from '$/hooks/animals';

import Header from '../../components/Header';
import LockedIfBusy from '../../components/LockedIfBusy';
import RebirthOutcomes from '../RebirthOutcomes/RebirthOutcomes';
import { useOwnedByCurrentAddress } from '../../hooks';
import st from './TabRebirth.module.scss';

type TabRebirthProps = {
    animal: AnimalType;
};

const TabRebirth: FC<TabRebirthProps> = ({ animal }: { animal: AnimalType }) => {
    const history = useHistory();
    const { nftId } = useParams<{ nftId: string }>();
    const { t } = useTranslation();
    const { authType } = useAuth();
    const animalName = animal.toLowerCase();
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);
    const { data: { assetId } = {} } = useAnimalDetailsV2(nftId, animal);

    const { data: extraFee } = useOracleStaticValue('extraFee');
    const firstRebirthAssetPrice = animal === AnimalType.FELINES ? 'Pete' : 'Waves';
    const secondRebirthAssetPrice = animal === AnimalType.TURTLES ? 'Spice' : 'undefined';
    const { data: firstRebirthPrice } = useOracleStaticValue(
        `${animalName}${firstRebirthAssetPrice}RebirthPrice` as
            | 'canineWavesRebirthPrice'
            | 'turtleWavesRebirthPrice'
            | 'felinePeteRebirthPrice',
    );
    const { data: secondRebirthPrice } = useOracleStaticValue(
        `${animalName}${secondRebirthAssetPrice}RebirthPrice` as 'turtleSpiceRebirthPrice',
    );

    const showWavesPrice = (firstRebirthPrice || 0) / 1e8;

    const handleReborn = useEffectiveCallback(async () => {
        if (!assetId) {
            return;
        }
        const confirmed = await swal({
            title: t('common.are_you_sure'),
            type: 'info',
            icon: 'info',
            buttons: {
                confirm: {
                    text: t(`${animalName}_page.rebirth_tab.btn_text`, {
                        showWavesPrice,
                    }),
                    value: true,
                    visible: true,
                    className: 'bg-success',
                    closeModal: false,
                },
                cancel: {
                    text: t('common.cancel'),
                    value: null,
                    visible: true,
                    closeModal: true,
                },
            },
        });

        if (!confirmed) {
            swal.close();
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.initRebirth,
                authType,
                assetId,
                firstRebirthPrice,
                secondRebirthPrice ?? (0 as integer),
                extraFee as integer,
                animal,
            );

            await waitForTransaction();
            swal.close();
            history.replace(generatePath(ROUTES[`REBIRTH_${animal}`], { nftId: assetId }));
        } catch (e) {
            swal.close();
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
