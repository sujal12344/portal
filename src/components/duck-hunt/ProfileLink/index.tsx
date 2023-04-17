import { forwardRef } from 'react';

import { ROUTES } from '$/constants';
import useHuntTheme from '$/hooks/themes/useHuntTheme';
import Icon from '$/components/common/Icon';

import { RoundLink } from '../controls';
import imgAvatar from '../../../assets/sprite/duckling.svg';

const ProfileLink = forwardRef<HTMLAnchorElement>((_, ref) => {
    const { value: theme } = useHuntTheme();

    return (
        <RoundLink
            ref={ref}
            icon={theme === 'halloween' ? '👻' : <Icon item={imgAvatar} />}
            to={ROUTES.HUNT_PROFILE}
            textColor="grayWhite"
            title="0 lvl"
        />
    );
});
ProfileLink.displayName = 'ProfileLink';

export default ProfileLink;
