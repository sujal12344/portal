import { FC, ReactNode } from 'react';
import { generatePath } from 'react-router';

import TaskButton from '../TaskButton/TaskButton';
import UserExperience from '../UserExperience/UserExperience';
import { WELCOME_LINKS, WelcomeLinkConfig } from './constants';
import WelcomeContent from './WelcomeContent';
import WelcomeLink from './WelcomeLink';

interface Props {
    title?: ReactNode;
    className?: string;
}

const WelcomeView: FC<Props> = ({ title, className }) => (
    <WelcomeContent title={title} className={className}>
        <UserExperience />
        <TaskButton />
        {WELCOME_LINKS.map((link: WelcomeLinkConfig) => (
            <WelcomeLink
                key={link.id}
                href={generatePath(link.href)}
                title={link.title}
                icon={link.icon}
                color={link.color}
                params={link.params}
            />
        ))}
    </WelcomeContent>
);

export default WelcomeView;
