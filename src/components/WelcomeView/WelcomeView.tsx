import { FC, ReactNode } from 'react';
import { generatePath } from 'react-router';

import guideIcon from '$/assets/svg/button-circles/guide.svg';
import marketplaceIcon from '$/assets/svg/button-circles/marketplace.svg';
import eggsIcon from '$/assets/svg/button-circles/eggs.svg';
import ducklingIcon from '$/assets/svg/button-circles/duckling.svg';

import WelcomeContent from './WelcomeContent';
import WelcomeLink from './WelcomeLink';
import ROUTES from '../../constants/routes';
import TaskButton from '../TaskButton/TaskButton';
import UserExperience from '../UserExperience/UserExperience';

interface Props {
    title?: ReactNode;
    className?: string;
}

const WelcomeView: FC<Props> = ({ title, className }) => (
    <WelcomeContent title={title} className={className}>
        <UserExperience />
        <TaskButton />
        <WelcomeLink href={generatePath(ROUTES.GUIDE)} title="portfolio.empty.guide" icon={guideIcon} color="violet" />
        <WelcomeLink
            href={generatePath(ROUTES.MARKETPLACE_OFFERS)}
            title="portfolio.empty.buy"
            icon={marketplaceIcon}
            color="pink"
        />
        <WelcomeLink href={ROUTES.HATCH_DUCK} title="portfolio.empty.hatch" icon={eggsIcon} color="yellow" />
        <WelcomeLink href={ROUTES.HATCH_DUCKLING} title="portfolio.empty.raise" icon={ducklingIcon} color="cyan" />
    </WelcomeContent>
);

export default WelcomeView;
