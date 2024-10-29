import { forwardRef } from 'react';

import Icon from '$/components/common/Icon';
import { ROUTES } from '$/constants';
import useLevelInfo from '$/hooks/hunt/useLevelInfo';
import useHuntTheme from '$/hooks/themes/useHuntTheme';

import imgAvatar from '../../../assets/sprite/duckling.svg';
import { RoundLink } from '../controls';

const ProfileLink = forwardRef<HTMLAnchorElement>((_, ref) => {
    const { value: theme } = useHuntTheme();
    const levelInfo = useLevelInfo();

    const title = levelInfo?.currentLevel ? `${levelInfo.currentLevel + 1} lvl` : '';

    return (
        <RoundLink
            ref={ref}
            icon={theme === 'halloween' ? '👻' : <Icon item={imgAvatar} />}
            to={ROUTES.HUNT_PROFILE}
            textColor="grayWhite"
            title={title}
        />
    );
});
ProfileLink.displayName = 'ProfileLink';

export default ProfileLink;
