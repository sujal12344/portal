import React from 'react';
import { useTranslation } from 'react-i18next';
import { useRecoilValue } from 'recoil';

import { toEggs } from '$shared/domain/amounts';

import ducksService from '$/services/api/ducks';
import artefactService from '$/services/api/artefact';
import useUserStealingChance from '$/hooks/hunt/useUserSteailingChance';

import { rewardAtom } from '../../state';
import SplashView from '../../components/SplashView';
import RewardFooter from './RewardFooter';
import classes from './Reward.module.css';

const Reward = (): JSX.Element | null => {
    const { t } = useTranslation();
    const reward = useRecoilValue(rewardAtom);
    const stealingChance = useUserStealingChance();

    if (!reward) {
        return null;
    }

    if (reward.type === '$SPICE') {
        if (reward.amount === 0) {
            return (
                <SplashView
                    title="OH! NO SPICE REWARD"
                    subtitle={`You have a ${stealingChance}% chance of success when stealing someone's egg and this time, the reward went to the owner, try your luck with another one!`}
                    footer={<RewardFooter />}
                />
            );
        }

        return (
            <SplashView
                cover={
                    <div className={classes.spiceBackground}>
                        <img src="/static/img/token/spice.svg" alt="spice" />
                    </div>
                }
                title={`${toEggs(reward.amount).toFixed(3)} $SPICE`}
                footer={<RewardFooter />}
            />
        );
    }

    if (reward.type === 'DUCK') {
        const { meta } = reward;
        const {
            duckDetails: { image, name },
        } = ducksService.getDuckParametersFromGenotype(meta.name);

        if (meta.name === 'DUCK-WWWWWZOE-JU') {
            return (
                <SplashView
                    cover={<video src="/static/duck/zoe.mp4" muted autoPlay loop />}
                    title={name}
                    subtitle={meta.name}
                    footer={<RewardFooter />}
                />
            );
        }

        return (
            <SplashView
                cover={<img src={image} height={240} alt={meta.name} />}
                title={name}
                subtitle={meta.name}
                footer={<RewardFooter />}
            />
        );
    }

    if (reward.type === 'ITEM') {
        const { meta } = reward;
        const image = artefactService.getItemImage(meta.name);
        const title = artefactService.getItemTitle(meta.name);
        const description = artefactService.getItemDescription(meta.name);

        return (
            <SplashView
                cover={<img src={image} height={240} alt={meta.name} />}
                title={t(title)}
                subtitle={t(description)}
                footer={<RewardFooter />}
            />
        );
    }

    return null;
};

export default Reward;
