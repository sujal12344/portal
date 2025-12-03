import React from 'react';
import { Trans, useTranslation } from 'react-i18next';

import artefactService from '$/services/api/artefact';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';

import st from './CosmeticItems.module.scss';
import { useSetRecoilState } from 'recoil';
import { animalPageRefetchAtom } from '../../config';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import useCosmeticItemsByGroup from '$/hooks/items/useCosmeticItemsByGroup';

interface Props {
    assetId: assetId;
    name: string;
}

const AvailableItem = ({ name, assetId }: Props): JSX.Element => {
    const { authType, userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(useCosmeticItemsByGroup(userAddress));
    const { nftId: animalId } = useRouteParams();
    const { t } = useTranslation(['AnimalPage', 'ArtefactsTypes'], { nsMode: 'fallback' });
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const setTs = useSetRecoilState(animalPageRefetchAtom);
    const { checkTaskCompletion } = useTaskCompletionCheck();

    const selectItem = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.wearItemToDuck,
                authType,
                animalId,
                assetId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Worn successfully!');
            setTs(new Date().getTime());

            // Check for task completion (WEARITEM task)
            try {
                await checkTaskCompletion();
            } catch (error) {
                console.error('[AnimalPage AvailableItem] Failed to check task completion:', error);
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <div role="button" tabIndex={-1} className={st.selectionItem} onClick={selectItem} onKeyPress={selectItem}>
            <img src={artefactService.getItemImage(name)} alt={name} className={st.selectionImage} />
            <p>
                <Trans ns="ArtefactsTypes" i18nKey={`${name.replace('-', '_').toLowerCase()}.title`} />
            </p>
        </div>
    );
};

export default AvailableItem;
