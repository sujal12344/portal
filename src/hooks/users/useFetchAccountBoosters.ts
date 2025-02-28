import { useQuery, UseQueryResult } from 'react-query';

import { ONE_HOUR, ONE_MINUTE } from '$shared/constants';
import { AccountBoosterType } from '$shared/types/artefacts';

import accountBoosterService from '$/services/api/account-boosters';

const useFetchAccountBoosters = (owner: addressId): UseQueryResult<AccountBoosterType[]> =>
    useQuery(
        ['booster-stats', owner],
        () =>
            accountBoosterService
                .fetchStakedForUser(owner)
                .then((items) => items.map(({ key }) => key.split('_')[0] as AccountBoosterType)),
        { staleTime: ONE_HOUR },
    );

export default useFetchAccountBoosters;
