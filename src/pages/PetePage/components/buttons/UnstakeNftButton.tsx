import { Trans } from 'react-i18next';

import { usePeteClaimNFTAvailable } from '$/hooks/pete/usePete';
import useAuth from '$/hooks/useAuth';
import { usePetesHandler } from '$/pages/BalancePage/hooks';

import usePageParams from '../../hooks/usePageParams';
import ActionButton from './ActionButton';

const UnstakeNftButton = (): JSX.Element => {
    const { nftId } = usePageParams();
    const { userAddress } = useAuth();
    const { handleUnstakeNFT } = usePetesHandler();
    const { data: claimValue } = usePeteClaimNFTAvailable(userAddress);
    const peteUnstakeNft = () => {
        handleUnstakeNFT(nftId || '');
    };
    const hasValueToClaim = () => claimValue && claimValue > 0;
    return (
        <ActionButton onClick={peteUnstakeNft}>
            {hasValueToClaim() ? claimValue : ''} <Trans i18nKey="pete.unstake_nft" />
        </ActionButton>
    );
};

export default UnstakeNftButton;
