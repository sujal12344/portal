import { useTranslation } from 'react-i18next';
import React from 'react';

import { isJackpot } from '$shared/domain/ducks';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { duckHouseQueryCacheKey } from '$/hooks/items/useDuckHouseDucks';
import useDucksForDuckhouse, { ducksForDuckhouseQueryKey } from '$/hooks/duck/useDucksForDuckhouse';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import { usePerches } from '$/hooks/items';
import DuckV2 from '$/components/Cards/DuckV2';

import usePageData from '../../hooks/usePageData';
import { DUCK_LIST_MODAL_TYPE } from '../../constants';
import DuckListModalTemplate from './DuckListModalTemplate';

const DuckCard = ({ duck }: { duck: IDuckDetailsV2 }) => {
    const { artefact } = usePageData();
    const artefactId = artefact?.assetId ?? '';
    const type = artefact?.type ?? 'ART-HOUSE';
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const { data: perches = {} } = usePerches();
    const invalidateQueryCache = useInvalidateQueryCache(
        duckHouseQueryCacheKey(artefactId),
        ducksForDuckhouseQueryKey(userAddress),
    );
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const jackpotPerchColor = (perches) => {
        const color = Object.keys(perches).find((key) => perches[key] > 0);

        return color === undefined ? 'R' : color;
    };
    const selectDuck = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.stakeDuckIntoHouse,
                authType,
                type,
                artefactId,
                duck.assetId,
                isJackpot(duck) ? jackpotPerchColor(perches) : duck.name.split('-')[2][1],
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Staked successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <DuckV2
            buttonText="Select"
            params={duck}
            onClick={selectDuck}
            isAuth
            withoutLink
            withoutAuth
            withoutExtra
            disabled={!jackpotPerchColor(perches)}
        />
    );
};

const SelectDuckForDuckhouseModal = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { data: ducks, isLoading, isFetching } = useDucksForDuckhouse(userAddress);

    return (
        <DuckListModalTemplate
            type={DUCK_LIST_MODAL_TYPE.SELECT_DUCK_FOR_DUCKHOUSE}
            ducks={ducks}
            isLoading={isLoading || isFetching}
        >
            {ducks?.map((duck) => (
                <DuckCard key={duck.assetId} duck={duck} />
            ))}
        </DuckListModalTemplate>
    );
};

export default SelectDuckForDuckhouseModal;
