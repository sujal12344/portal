import { FC, useCallback, useEffect, useState } from 'react';
import { generatePath, useLocation } from 'react-router';
import { useHistory } from 'react-router-dom';
import { useSelector } from 'react-redux';

import Wrap from '$/components/common/Wrap';
import { ROUTES } from '$/constants';
import GameApiService from '$/services/Wars/GameApiService';
import GameplayService from '$/services/Wars/GameplayService';
import { authAddressSelector } from '$/store/selectors';

import HeaderDropdownMenu from '../HeaderDropdownMenu';
import st from './GameHeader.module.scss';

const GameHeader: FC = () => {
    const history = useHistory();
    const location = useLocation();
    const address = useSelector(authAddressSelector);
    const isGameplay = location.pathname.includes('gameplay');
    const [previousLocation, setPreviousLocation] = useState('');

    const cleanUpMatchMaking = useCallback(async () => {
        if (!GameplayService.isOpponentFound) {
            const duck = await GameApiService.fetchRentedDuck(address);
            if (duck) {
                await GameApiService.tryUnlockDuck(duck.assetId);
            }
            await GameplayService.leaveMatchMaking();
        }
    }, [address]);

    async function onClick() {
        if (isGameplay) {
            history.goBack();
        } else {
            history.push(generatePath(ROUTES.PLAY_AND_EARN_MODAL));
        }
    }

    useEffect(() => {
        if (previousLocation !== location.pathname) {
            if (previousLocation.includes('gameplay')) {
                cleanUpMatchMaking().then(() => (GameplayService.isOpponentFound = false));
            }

            setPreviousLocation(location.pathname);
        }
    }, [location.pathname, isGameplay, cleanUpMatchMaking, previousLocation]);

    return (
        <div className={st.gameHeader}>
            <Wrap className={st.content}>
                {GameplayService.hasPlayerSignedMatch && isGameplay ? null : (
                    <button type="button" onClick={onClick}>
                        <img src="/img/icon-close-white.svg" alt="close" />
                    </button>
                )}
                {isGameplay ? null : <HeaderDropdownMenu />}
            </Wrap>
        </div>
    );
};

export default GameHeader;
