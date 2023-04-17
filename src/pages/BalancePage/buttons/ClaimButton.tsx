import React from 'react';

import type { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { useClaimReward } from '../hooks';
import ActionButton from './ActionButton';

interface Props {
    collectiveFarmBalance: CollectiveFarmBalance;
}

const ClaimButton = ({ collectiveFarmBalance }: Props): JSX.Element => {
    const claimReward = useClaimReward(collectiveFarmBalance);

    return <ActionButton title="balance.buttons.claim" onClick={claimReward} />;
};

export default ClaimButton;
