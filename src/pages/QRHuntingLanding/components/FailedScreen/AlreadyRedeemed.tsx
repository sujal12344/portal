import FailedScreenTemplate from './Template';
import looseImg from './assets/loose.svg';

const AlreadyRedeemed = (): JSX.Element => (
    <FailedScreenTemplate
        title="You've already redeemed this code"
        text="Try to look around for another code"
        imgSrc={looseImg}
    />
);

export default AlreadyRedeemed;
