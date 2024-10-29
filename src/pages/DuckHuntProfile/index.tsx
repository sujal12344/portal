/* eslint-disable react/no-array-index-key */
import { useCallback, VFC } from 'react';
import { generatePath, useHistory } from 'react-router';
import { Link } from 'react-router-dom';

import HuntDuck from '$/components/Cards/HuntDuck';
import Button from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import Text from '$/components/common/Text';
import EggBalance from '$/components/duck-hunt/EggBalance';
import HuntText from '$/components/duck-hunt/HuntText';
import Overlay from '$/components/Overlay';
import { ROUTES } from '$/constants';
import useLockedDucks from '$/hooks/hunt/useLockedDucks';
import useAuth from '$/hooks/useAuth';
import useLogout from '$/hooks/useLogout';
import shortenString from '$/utils/shortenString';

import ProfileBlock from './components/ProfileBlock';
import getLinks from './config';
import st from './Profile.module.scss';
import SkillsBlock from './smarties/SkillsBlock';

const DuckHuntProfile: VFC = () => {
    const history = useHistory();
    const { userAddress: address } = useAuth();
    const logOut = useLogout();
    const { data: ducks = [] } = useLockedDucks();

    const handleClose = useCallback(() => {
        const hasHistory = history.length > 1;

        if (hasHistory) {
            history.goBack();
        } else {
            history.replace(ROUTES.HUNT);
        }
    }, [history]);

    return (
        <Overlay
            isShown
            title={
                <HuntText thin size="h5" className={st.title}>
                    {shortenString(address, 7)}
                </HuntText>
            }
            titleContainerClassName={st.titleContainer}
            containerClassName={st.overlay}
            className={st.container}
            onClose={handleClose}
        >
            <ProfileBlock>
                <EggBalance />
            </ProfileBlock>

            <ProfileBlock>
                <SkillsBlock />
            </ProfileBlock>

            <ProfileBlock fullWidth={ducks.length !== 0}>
                {!ducks.length && (
                    <div className={st.noDucks}>
                        <Text as="p" color="black">
                            You will gain access to your $SPICE rewards in 24 hours after you send a duck to the game
                        </Text>

                        <Button href={ROUTES.HUNT_NEED_DUCK} fluid className={st.button}>
                            Get a duck
                        </Button>
                    </div>
                )}

                {Boolean(ducks.length) && (
                    <MobileScrollerContainer contentClassName={st.cards}>
                        {ducks.map((duck, index) => (
                            <HuntDuck
                                isAuth
                                withoutAuth
                                withoutGeneration
                                className={st.duck}
                                key={duck.assetId + index}
                                disabled={false}
                                params={duck}
                                to={generatePath(ROUTES.HUNT_DUCK, { nftId: duck.assetId })}
                            />
                        ))}
                    </MobileScrollerContainer>
                )}
            </ProfileBlock>

            {getLinks(address, logOut).map(({ list, type }) => (
                <ProfileBlock key={type}>
                    {list.map(({ external, href, title, onClick }) => (
                        <div key={title} className={st.item}>
                            {external ? (
                                <ExternalLink href={href} className={st.link} onClick={onClick}>
                                    {title}
                                </ExternalLink>
                            ) : (
                                <Link to={href} className={st.link} onClick={onClick}>
                                    {title}
                                </Link>
                            )}
                        </div>
                    ))}
                </ProfileBlock>
            ))}
        </Overlay>
    );
};

export default DuckHuntProfile;
