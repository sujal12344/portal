import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { ReferralRanking, UserReference } from '$shared/services/referrals/data-types';

import egg from '$/assets/svg/egg.svg';
import referralService from '$/services/api/referral';
import { showSuccessMessage } from '$/services/utils';

// eslint-disable-next-line import/prefer-default-export
export const usePageData = (): Array<{ title: string; icon?: string; value: string }> => {
    const { address } = useParams<Record<string, string>>();
    const { t } = useTranslation();
    const [state, setState] = useState({
        earnedOnReferrals: '...',
        referralsCount: '...',
    });

    useEffect(() => {
        referralService
            .getReferrerReward(address)
            .then((res) => {
                setState((oldState) => ({
                    ...oldState,
                    earnedOnReferrals: (res / 1e8).toFixed(4),
                }));
            })
            .catch((e) => {
                showSuccessMessage(t, e.message.toString());
            });

        referralService
            .getReferralsCount(address)
            .then((res) => {
                setState((oldState) => ({
                    ...oldState,
                    referralsCount: res.toFixed(0),
                }));
            })
            .catch((e) => {
                showSuccessMessage(t, e.message.toString());
            });
    }, [address, t]);

    return [
        {
            title: 'referrals.joined_referrals',
            value: state.referralsCount,
        },
        {
            title: 'referrals.reward',
            icon: egg,
            value: state.earnedOnReferrals,
        },
    ];
};

export const useReferrerData = (address: string): UserReference[] => {
    const [state, setState] = useState<UserReference[]>([]);

    useEffect(() => {
        referralService.getReferralsbyReferrer(address).then((res) => {
            setState(res);
        });
    }, [address]);

    return state;
};

export const useReferrerRanking = (address: string): ReferralRanking[] => {
    const [state, setState] = useState<ReferralRanking[]>([]);

    useEffect(() => {
        referralService.getReferralsRanking().then((res) => {
            setState(res);
        });
    }, [address]);

    return state;
};
