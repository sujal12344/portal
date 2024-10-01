import { useQuery, UseQueryResult } from 'react-query';

import { AccountBoosterType } from '$shared/types/artefacts';
import { ONE_MINUTE } from '$shared/constants';

import accountBoosterService from '$/services/api/account-boosters';

const useFetchAccountBoosters = (owner: addressId): UseQueryResult<AccountBoosterType[]> =>
    useQuery(
        ['booster-stats', owner],
        () =>
            accountBoosterService
                .fetchStakedForUser(owner)
                .then((items) => items.map(({ key }) => key.split('_')[0] as AccountBoosterType)),
        { staleTime: 10 * ONE_MINUTE },
    );

export default useFetchAccountBoosters;
