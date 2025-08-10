import { useQuery } from '@tanstack/react-query';

import { ONE_HOUR } from '$shared/constants';
import { AccountBoosterType } from '$shared/types/artefacts';

import accountBoosterService from '$/services/api/account-boosters';

const useFetchAccountBoosters = (owner: addressId) =>
    useQuery({
        queryKey: ['booster-stats', owner],
        queryFn: async () =>
            accountBoosterService
                .fetchStakedForUser(owner)
                .then((items) => items.map(({ key }) => key.split('_')[0] as AccountBoosterType)),
        staleTime: ONE_HOUR,
    });

export default useFetchAccountBoosters;
