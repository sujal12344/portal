import { useEffect, useState } from 'react';

import { AccountBoosterType } from '$shared/types/artefacts';

import accountBoosterService from '$/services/api/account-boosters';

const useFetchAccountBoosters = (owner: addressId | undefined | null): AccountBoosterType[] => {
    const [accountBoosters, setAccountBoosters] = useState<AccountBoosterType[]>([]);
    const fetchData = async () => {
        if (!owner) return;
        const items = await accountBoosterService.fetchStakedForUser(owner);
        const stakedAccountBoosterItems: AccountBoosterType[] = items.map(({ key }) => {
            const itemName = key.split('_')[0] as AccountBoosterType;
            return itemName;
        });
        setAccountBoosters(stakedAccountBoosterItems);
    };
    useEffect(() => {
        fetchData();

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountBoosters, owner]);
    return accountBoosters;
};

export default useFetchAccountBoosters;
