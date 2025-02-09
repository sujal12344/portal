import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useHistory } from 'react-router';
import { useRecoilState } from 'recoil';

import { IArtefactV2 } from '$shared/types';

import SelectArtefactForArtefactModal from '$/components/old-pages/Portfolio/components/Modals/ArtefactModal/SelectArtefactForArtefactModal';
import { ROUTES } from '$/constants';
import { artefactQueryKey } from '$/hooks/items/useArtefact';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { useRouteParams } from '$/hooks/react-router';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import { ARTEFACT_LIST_MODAL_TYPE } from '../../constants';
import usePageData from '../../hooks/usePageData';
import { duckListModalTypeAtom } from '../../state/modals';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';

const SelectArtefactToCopyModal = (): JSX.Element => {
    const { artefact } = usePageData();
    const { nftId: artefactId } = useRouteParams(ROUTES.ITEM);
    const history = useHistory();
    const { t } = useTranslation();
    const { userAddress, authType } = useAuth();
    const { data: userArtefacts } = useArtefactUserV2(userAddress);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: duplicatorFee } = useOracleStaticValue('duplicatorFee');
    const invalidateQueryCache = useInvalidateQueryCache(artefactQueryKey(artefactId));
    const [currentModelType, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const [artefacts, setArtefacts] = useState<IArtefactV2[]>([]);

    const onCloseModal = () => setCurrentModelType(ARTEFACT_LIST_MODAL_TYPE.NONE);

    const getAllArtefacts = async () => {
        const uId = new Set();
        const singleArtefacts = userArtefacts?.filter((item) => {
            const isDup = uId.has(item.type);
            uId.add(item.type);
            return !isDup;
        });
        if (singleArtefacts) {
            setArtefacts(singleArtefacts);
        }
    };

    const selectItem = useEffectiveCallback(async (dupliArtefact: IArtefactV2, selectedArtefact: IArtefactV2) => {
        try {
            if (!artefact) return;
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.copyArtefact,
                authType,
                dupliArtefact.assetId,
                selectedArtefact.assetId,
                duplicatorFee,
                extraFee,
            );

            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Item Duplicated!');
            setCurrentModelType(ARTEFACT_LIST_MODAL_TYPE.NONE);
            history.push(`/portfolio/${userAddress}/items`);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(message, e));
        }
    });

    useEffect(() => {
        getAllArtefacts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <SelectArtefactForArtefactModal
            isOpen={currentModelType === ARTEFACT_LIST_MODAL_TYPE.SELECT_ARTEFACT_TO_COPY}
            artefact={artefact as IArtefactV2}
            artefacts={artefacts}
            onClose={onCloseModal}
            disableForm={false}
            onSelect={selectItem}
            isPageWithNoParams
        />
    );
};

export default SelectArtefactToCopyModal;
