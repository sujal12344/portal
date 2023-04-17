import FailedScreenTemplate from './Template';
import notParticipated from './assets/not-participated.svg';

const NotParticipated = (): JSX.Element => (
    <FailedScreenTemplate
        withLink
        title="Duck was here"
        text="The Hunt is finished. There are more ducks and ways to try your economic genius in Waves Ducks"
        imgSrc={notParticipated}
    />
);

export default NotParticipated;
