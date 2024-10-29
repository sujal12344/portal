import { FC } from 'react';
import {
    FacebookIcon,
    FacebookShareButton,
    TelegramIcon,
    TelegramShareButton,
    TwitterIcon,
    TwitterShareButton,
} from 'react-share';
import { useRecoilValue } from 'recoil';

import { RewardTypesEnum } from '$shared/types/hunt';

import HuntText from '$/components/duck-hunt/HuntText';
import { APP_URL } from '$/constants';
import CopyBox from '$/pages/BuyEggPage/features/components/CopyBox';

import { rewardAtom } from '../../state';
import classes from './Reward.module.css';

const RewardShare: FC = () => {
    const reward = useRecoilValue(rewardAtom);

    if (reward?.type === RewardTypesEnum.SPICE && reward.amount === 0) {
        return null;
    }

    const shareUrl = `${APP_URL}/reward/${reward?.id}`;
    const hashTags = ['wavesducks', 'gameFI', '$EGG', 'nft'];

    return (
        <>
            <HuntText color="black" size="h5">
                Share it with your friends !
            </HuntText>
            <div className={classes.shareItems}>
                <FacebookShareButton url={shareUrl} hashtag="wavesducks">
                    <FacebookIcon round />
                </FacebookShareButton>
                <TelegramShareButton url={shareUrl}>
                    <TelegramIcon round />
                </TelegramShareButton>
                <TwitterShareButton url={shareUrl} hashtags={hashTags} related={['wavesducks']}>
                    <TwitterIcon round />
                </TwitterShareButton>
            </div>
            <div>
                <CopyBox value={shareUrl} />
            </div>
        </>
    );
};

export default RewardShare;
