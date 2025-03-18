import { Trans } from 'react-i18next';

import { usePetesHandler } from '$/pages/BalancePage/hooks';

import usePageParams from '../../hooks/usePageParams';
import ActionButton from './ActionButton';

const StakeNftButton = (): JSX.Element => {
    const { nftId } = usePageParams();
    const { handleStakeNFT } = usePetesHandler();
    const peteStakeNft = () => {
        handleStakeNFT(nftId || '');
    };
    return (
        <ActionButton onClick={peteStakeNft}>
            <Trans i18nKey="pete.stake_nft" />
        </ActionButton>
    );
};

export default StakeNftButton;
