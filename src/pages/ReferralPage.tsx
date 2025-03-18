import { useEffect } from 'react';
import { useParams } from 'react-router-dom';

import { isAddress } from '$shared/domain/guards';

import { setReferrerAddress } from '$/browser/localStorage';
import referralService from '$/services/api/referral';

import LandingMain from './LandingMain';

const ReferralPage = (): JSX.Element => {
    const { referral } = useParams<{ referral: string }>();

    useEffect(() => {
        if (isAddress(referral)) {
            setReferrerAddress(referral);
        } else {
            referralService.getAddressFromRefKey(referral || '').then((referrerAddress) => {
                if (referrerAddress == null) {
                    return;
                }
                setReferrerAddress(referrerAddress);
            });
        }
    }, [referral]);

    return <LandingMain />;
};

export default ReferralPage;
