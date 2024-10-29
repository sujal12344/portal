import { useEffect } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import { WarsStage } from '$shared/enums';
import type { WarsState } from '$shared/types';

import ContentWrapper from '$/components/layout/ContentWrapper';
import GameplayService from '$/services/Wars/GameplayService';
import type { RootState } from '$/store';
import { cleanupGameplay, loadFarms, loadGameData } from '$/store/actions/wars.actions';

import PageLoader from '../../../common/PageLoader';
import CollectiveFarmCard from './Card/Card';
import styles from './CollectiveFarms.module.scss';

const ChooseCollectiveFarm = (): JSX.Element => {
    const wars = useSelector<RootState>((state) => state.wars, shallowEqual) as WarsState;
    const dispatch = useDispatch();

    useEffect(() => {
        if (wars.stage > WarsStage.Lobby) {
            GameplayService.leaveGame().then();
            dispatch(cleanupGameplay());
            dispatch(loadGameData());
        }
    }, [dispatch, wars.stage]);
    useEffect(() => {
        if (!wars.farms) dispatch(loadFarms());
    }, [dispatch, wars.farms]);

    if (wars.farms === null) return <PageLoader />;

    return (
        <ContentWrapper className={styles.contentWrapper}>
            <div className={styles.columns}>
                {wars.farms.map((farm) => (
                    <CollectiveFarmCard key={farm.contract} farm={farm} />
                ))}
            </div>
        </ContentWrapper>
    );
};
export default ChooseCollectiveFarm;
