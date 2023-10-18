import { useRecoilValue } from 'recoil';
import {
    FacebookIcon,
    FacebookShareButton,
    TelegramShareButton,
    TelegramIcon,
    TwitterShareButton,
    TwitterIcon,
} from 'react-share';
import { FC } from 'react';

import { RewardTypesEnum } from '$shared/types/hunt';

import { APP_URL } from '$/constants';
import HuntText from '$/components/duck-hunt/HuntText';
import CopyBox from '$/pages/BuyEggPage/features/components/CopyBox';

import { rewardAtom } from '../../state';
import classes from './Reward.module.css';

const RewardShare: FC = () => {
    const reward = useRecoilValue(rewardAtom);

    if (reward?.type === RewardTypesEnum.SPICE && reward.amount === 0) {
        return null;
    }

    const shareUrl = `${APP_URL}/reward/${reward?.id}`;

    return (
        <>
            <HuntText color="black" size="h5">
                Share it with your friends !
            </HuntText>
            <div className={classes.shareItems}>
                <FacebookShareButton url={shareUrl}>
                    <FacebookIcon round />
                </FacebookShareButton>
                <TelegramShareButton url={shareUrl}>
                    <TelegramIcon round />
                </TelegramShareButton>
                <TwitterShareButton url={shareUrl}>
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
