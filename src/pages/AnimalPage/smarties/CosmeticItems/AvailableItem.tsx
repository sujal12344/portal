import React from 'react';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import artefactService from '$/services/api/artefact';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { duckConnectionsQueryKey } from '$/hooks/duck/useDuckСonnections';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';

import st from './CosmeticItems.module.scss';

interface Props {
    assetId: assetId;
    name: string;
}

const AvailableItem = ({ name, assetId }: Props): JSX.Element => {
    const { authType } = useAuth();
    const { nftId: duckId } = useRouteParams(ROUTES.DUCK);
    const { t } = useTranslation();
    const invalidateQueryCache = useInvalidateQueryCache(duckConnectionsQueryKey(duckId));
    const { data: extraFee } = useOracleStaticValue('extraFee');

    const selectItem = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.wearItemToDuck,
                authType,
                duckId,
                assetId,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Worn successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <div role="button" tabIndex={-1} className={st.selectionItem} onClick={selectItem} onKeyPress={selectItem}>
            <img src={artefactService.getItemImage(name)} alt={name} className={st.selectionImage} />
            <p>{t(`artefacts.types.${name.replace('-', '_').toLowerCase()}.title`)}</p>
        </div>
    );
};

export default AvailableItem;
