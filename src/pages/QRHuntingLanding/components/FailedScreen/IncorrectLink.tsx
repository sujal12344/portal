import FailedScreenTemplate from './Template';
import looseImg from './assets/loose.svg';

const IncorrectLink = (): JSX.Element => (
    <FailedScreenTemplate
        title="Incorrect link"
        text="Try to enter correct address or look around for another code"
        imgSrc={looseImg}
    />
);

export default IncorrectLink;
