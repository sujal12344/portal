import { Trans, useTranslation } from 'react-i18next';

import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';
import artefactService from '$/services/api/artefact';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import st from './CosmeticItems.module.scss';
import { useSetRecoilState } from 'recoil';
import { duckPageRefetchAtom } from '../../config';
import { useNavigate } from 'react-router';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

interface Props {
    assetId: assetId;
    name: string;
}

const swal = withReactContent(Swal);

const AvailableItem = ({ name, assetId }: Props): JSX.Element => {
    const { userAddress, authType } = useAuth();
    const navigate = useNavigate();
    const { nftId: duckId } = useRouteParams();
    const { t } = useTranslation(['ArtefactsTypes', 'AnimalPage', 'translations'], { nsMode: 'fallback' });
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const setTs = useSetRecoilState(duckPageRefetchAtom);
    const { checkTaskCompletion } = useTaskCompletionCheck();
    const addArtefacts = ['ART-POMP', 'ART-XHAT'];

    const selectItem = useEffectiveCallback(async () => {
        try {
            if (addArtefacts.includes(name)) {
                const itemKey = name.toLowerCase().replace(/-/g, '_');
                const result = await swal.fire({
                    title: t(`${itemKey}.title`),
                    text: t(`${itemKey}.warning`),
                    showCancelButton: true,
                    confirmButtonText: t('common.confirm'),
                });
                if (!result.isConfirmed) {
                    return;
                }
            }

            const { waitForTransaction } = await transactionService.invokeAuthService(
                addArtefacts.includes(name) ? authService.addArtefactToDuck : authService.wearItemToDuck,
                authType,
                duckId,
                assetId,
                extraFee,
            );
            await waitForTransaction();
            if (addArtefacts.includes(name)) {
                navigate(`/portfolio/${userAddress}/ducks/1`);
            }
            setTs(Date.now());
            showSuccessMessage(t, 'Worn successfully!');

            // Check for task completion (WEARITEM task)
            try {
                await checkTaskCompletion();
            } catch (error) {
                console.error('[DuckPage AvailableItem] Failed to check task completion:', error);
            }
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <div role="button" tabIndex={-1} className={st.selectionItem} onClick={selectItem} onKeyPress={selectItem}>
            <img src={artefactService.getItemImage(name)} alt={name} className={st.selectionImage} />
            <p>
                <Trans ns="ArtefactsTypes" i18nKey={`${name.replace(/-/g, '_').toLowerCase()}.title`} />
            </p>
        </div>
    );
};

export default AvailableItem;
