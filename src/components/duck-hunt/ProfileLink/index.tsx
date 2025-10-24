import { forwardRef } from 'react';

import { ROUTES } from '$/constants';
import useLevelInfo from '$/hooks/hunt/useLevelInfo';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

import { RoundLink } from '../controls';

const imgAvatar = '/svg/duckling.svg';

const ProfileLink = forwardRef<HTMLAnchorElement>((_, ref) => {
    const { value: theme } = useHuntTheme();
    const levelInfo = useLevelInfo();

    const title = levelInfo?.currentLevel ? `${levelInfo.currentLevel + 1} lvl` : '';

    return (
        <RoundLink
            ref={ref}
            icon={theme === 'halloween' ? '👻' : <img src={imgAvatar} alt="avatar" />}
            to={ROUTES.HUNT_PROFILE}
            textColor="grayWhite"
            title={title}
        />
    );
});
ProfileLink.displayName = 'ProfileLink';

export default ProfileLink;
