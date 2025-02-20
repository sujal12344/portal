import { useTranslation } from 'react-i18next';

import { ROUTES } from '$/constants';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import artefactService from '$/services/api/artefact';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import st from './CosmeticItems.module.scss';
import { useSetRecoilState } from 'recoil';
import { duckPageRefetchAtom } from '../../config';

interface Props {
    assetId: assetId;
    name: string;
}

const AvailableItem = ({ name, assetId }: Props): JSX.Element => {
    const { authType } = useAuth();
    const { nftId: duckId } = useRouteParams(ROUTES.DUCK);
    const { t } = useTranslation();
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const setTs = useSetRecoilState(duckPageRefetchAtom);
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
            setTs(Date.now());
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
