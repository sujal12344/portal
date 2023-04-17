import FailedScreenTemplate from './Template';
import looseImg from './assets/loose.svg';

const Loose = (): JSX.Element => (
    <FailedScreenTemplate withLink title="Sorry, did not win" text="Better luck next time" imgSrc={looseImg} />
);

export default Loose;
