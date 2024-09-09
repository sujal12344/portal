import { useRecoilState } from 'recoil';
import { Alert, Modal, ModalBody, ModalHeader } from 'reactstrap';
import { Trans, useTranslation } from 'react-i18next';
import { useHistory } from 'react-router';

import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';
import { IArtefact } from '$shared/types';
import { WEARABLE_ITEM_GROUP } from '$shared/constants';

import useAuth from '$/hooks/useAuth';
import DuckV2 from '$/components/Cards/DuckV2';
import { CardsContainer } from '$/components/Cards';
import { authService } from '$/services/authentication';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import transactionService from '$/services/api/transaction';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { duckConnectionsQueryKey } from '$/hooks/duck/useDuckСonnections';
import { useRouteParams } from '$/hooks/react-router';
import { ROUTES } from '$/constants';

import usePageData from '../../hooks/usePageData';
import { duckListModalTypeAtom } from '../../state/modals';
import { DUCK_LIST_MODAL_TYPE } from '../../constants';
import useGetAvailableDucks from '../../hooks/useGetAvailableDucks';
import st from '../artefacts.module.css';

const DuckCard = ({ duck, artefact }: { duck: IDuckDetailsV2; artefact: IArtefact }): JSX.Element => {
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const { data: potionFee } = useOracleStaticValue('potionFee');
    const { userAddress, authType } = useAuth();
    const { nftId: duckId } = useRouteParams(ROUTES.DUCK);
    const invalidateQueryCache = useInvalidateQueryCache(duckConnectionsQueryKey(duckId));
    const [currentModelType, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const history = useHistory();
    const { t } = useTranslation();

    const selectItem = useEffectiveCallback(async (duck: IDuckDetailsV2) => {
        let successMessage = '';
        try {
            if (!artefact) return;
            if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.wearItemToDuck,
                    authType,
                    duck.assetId,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
                successMessage = 'Worn successfully';
            } else if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.copyDuck,
                    authType,
                    duck.assetId,
                    artefact.assetId,
                    extraFee,
                );
                await waitForTransaction();
            } else if (
                currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION &&
                artefact.name === 'ART-POTION'
            ) {
                const { waitForTransaction } = await transactionService.invokeAuthService(
                    authService.usePotion,
                    authType,
                    duck.assetId,
                    '',
                    artefact.assetId,
                    potionFee,
                );
                await waitForTransaction();
                successMessage = 'Farm Power has been reset';
            }

            await invalidateQueryCache();
            showSuccessMessage(t, successMessage);
            setCurrentModelType(DUCK_LIST_MODAL_TYPE.NONE);
            history.push(`/portfolio/${userAddress}/items`);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(message, e));
        }
    });

    return (
        <DuckV2
            buttonText="Select"
            params={duck}
            onClick={selectItem}
            isAuth
            withoutLink
            withoutAuth
            withoutExtra
            key={duck.assetId}
        />
    );
};

const SelectDuckModal = (): JSX.Element => {
    const { artefact } = usePageData();
    const [currentModelType, setCurrentModelType] = useRecoilState(duckListModalTypeAtom);
    const availableDucks = useGetAvailableDucks();
    const forbiddenCombinationHeadTypes = ['HEAD', 'HELMET', 'MASK'];
    const lowerCaseType = artefact?.type?.replace('-', '_').toLowerCase();

    const isOpen = Object.values(DUCK_LIST_MODAL_TYPE).some((modal) => modal === currentModelType);
    const onCloseModal = () => setCurrentModelType(DUCK_LIST_MODAL_TYPE.NONE);
    let ducklist: Array<IDuckDetailsV2 & IDuckDetailsLocked> | [] = [];
    if (
        currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_DRESS ||
        currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY
    ) {
        const artefactType = Object.entries(WEARABLE_ITEM_GROUP).find((item) => item[0] === artefact?.type);
        ducklist = availableDucks.filter((duck: IDuckDetailsV2) =>
            duck.connections?.every(
                (con) =>
                    artefactType &&
                    artefactType[1] !== con.type &&
                    !(
                        forbiddenCombinationHeadTypes.includes(con.type) &&
                        forbiddenCombinationHeadTypes.includes(artefactType[1])
                    ),
            ) &&
            !duck.name.endsWith('-JU') &&
            currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_COPY
                ? !duck.genotype.split('-')[1].startsWith('G')
                : null,
        );
    } else if (currentModelType === DUCK_LIST_MODAL_TYPE.SELECT_DUCK_TO_POTION) {
        ducklist = availableDucks.filter((duck) => duck.farmingParams?.stakedBefore);
    }

    return (
        <Modal isOpen={isOpen} size="xl" toggle={onCloseModal}>
            <ModalHeader toggle={onCloseModal}>
                <Trans i18nKey={`artefacts.types.${lowerCaseType}.title`} />
            </ModalHeader>

            <ModalBody>
                <div className={st['selectDuckModal-textContainer']}>
                    <span>
                        <Trans i18nKey={`artefacts.types.${lowerCaseType}.description`} />
                    </span>
                    <span className={st.chooseDuckText}>
                        <Trans i18nKey="common.choose_duck" />
                    </span>
                </div>
                <CardsContainer>
                    {ducklist.map((duck) => (
                        <DuckCard duck={duck} key={duck.assetId} artefact={artefact as IArtefact} />
                    ))}
                </CardsContainer>

                {availableDucks?.length === 0 && (
                    <Alert color="warning text-center">
                        <Trans i18nKey="portfolio.no_proper_duck" />
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default SelectDuckModal;
