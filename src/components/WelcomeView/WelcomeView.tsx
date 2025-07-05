import { FC, ReactNode } from 'react';
import { generatePath } from 'react-router';

import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';

import ROUTES from '../../constants/routes';
import TaskButton from '../TaskButton/TaskButton';
import UserExperience from '../UserExperience/UserExperience';
import WelcomeContent from './WelcomeContent';
import WelcomeLink from './WelcomeLink';
import { IMAGES_SERVICE_URL } from '$/constants';

interface Props {
    title?: ReactNode;
    className?: string;
}

const WelcomeView: FC<Props> = ({ title, className }) => (
    <WelcomeContent title={title} className={className}>
        <UserExperience />
        <TaskButton />
        <WelcomeLink
            href={generatePath(ROUTES.ONBOARDING)}
            title="empty.onboarding"
            icon={`${IMAGES_SERVICE_URL}/api/images/DUCK-WWWWZEUS-JU.svg`}
            color="green"
        />
        <WelcomeLink
            href={generatePath(ROUTES.GUIDE)}
            title="empty.guide"
            ns="PortfolioPage"
            icon={guideIcon}
            color="violet"
        />
        <WelcomeLink
            href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
            title="empty.buy"
            ns="PortfolioPage"
            icon={marketplaceIcon}
            color="pink"
        />
        <WelcomeLink href={ROUTES.HATCH_DUCK} title="empty.hatch" ns="PortfolioPage" icon={eggsIcon} color="yellow" />
    </WelcomeContent>
);

export default WelcomeView;
