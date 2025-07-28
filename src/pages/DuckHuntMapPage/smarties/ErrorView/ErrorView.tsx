import { useRecoilValue } from 'recoil';

import SplashView from '../../components/SplashView';
import { rewardErrorAtom } from '../../state';
import ErrorFooter from './ErrorFooter';

const ErrorView = (): JSX.Element => {
    const error = useRecoilValue(rewardErrorAtom);
    console.error('ErrorView:', error); // Debugging line to check the error value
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
