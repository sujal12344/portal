import { useRecoilValue } from 'recoil';

import { RentalSCStaticKeys } from '$shared/types/marketplaces';

import staticKeysAtom from '$/pages/MarketplaceRental/state/rentStaticKeys';

const useRentalStaticKeys = (): RentalSCStaticKeys => useRecoilValue<RentalSCStaticKeys>(staticKeysAtom);

export default useRentalStaticKeys;
