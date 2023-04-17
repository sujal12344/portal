import React from 'react';
import { useRecoilValue } from 'recoil';

import { rewardErrorAtom } from '../../state';
import SplashView from '../../components/SplashView';
import ErrorFooter from './ErrorFooter';

const ErrorView = (): JSX.Element => {
    const error = useRecoilValue(rewardErrorAtom);

    return (
        <SplashView
            cover={<img src="/img/landingMain/communityCards/crack.svg" height={200} alt="crack" />}
            title="OOPS"
            subtitle={
                error?.message?.toString().replace('Error: ', '') ??
                (typeof error === 'object' ? JSON.stringify({ ...error }) : error)
            }
            footer={<ErrorFooter />}
        />
    );
};

export default ErrorView;
