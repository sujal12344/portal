import React from 'react';
import { useSetRecoilState } from 'recoil';

import Text from '$/components/common/Text';
import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { currentUserHuntStats } from '$/hooks/hunt/useCurrentUserHuntStats';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { arSceneOpenedAtom, nearestEggAtom, rewardErrorAtom, rewardAtom } from '../../state';
import classes from './Reward.module.css';

const RewardFooter = (): JSX.Element => {
    const { isAuth } = useAuth();
    const setReward = useSetRecoilState(rewardAtom);
    const setArSceneOpened = useSetRecoilState(arSceneOpenedAtom);
    const setNearestEgg = useSetRecoilState(nearestEggAtom);
    const setError = useSetRecoilState(rewardErrorAtom);
    const invalidateQueryCache = useInvalidateQueryCache(currentUserHuntStats());

    const close = useEffectiveCallback(async () => {
        await invalidateQueryCache();
        setNearestEgg(null);
        setError(null);
        setReward(null);
        setArSceneOpened(false);
    });

    if (!isAuth) {
        return (
            <footer className={classes.footer}>
                <Text>Connect your wallet to continue</Text>
                <Button href={`${ROUTES.LOGIN}?returnUrl=${ROUTES.HUNT_NEED_DUCK}`} color="white" fluid>
                    Connect
                </Button>
            </footer>
        );
    }

    return (
        <footer className={classes.footer}>
            <Button color="white" fluid onClick={close}>
                Continue
            </Button>
        </footer>
    );
};

export default RewardFooter;
