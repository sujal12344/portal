import { usePeteClaimStakedToken } from '$/hooks/pete/usePete';
import useAuth from '$/hooks/useAuth';

import { usePetesHandler } from '../hooks';
import ActionButton from './ActionButton';

const ClaimPeteButton = (): JSX.Element => {
    const { userAddress } = useAuth();
    const { data: claimValue } = usePeteClaimStakedToken(userAddress);
    const { handleClaim } = usePetesHandler();
    const claimValueFormated = claimValue ? claimValue / 1e8 : 0;
    const claim = () => {
        if (claimValue) handleClaim();
    };
    return <ActionButton title={`Claim ${claimValueFormated}`} onClick={claim} />;
};

export default ClaimPeteButton;
