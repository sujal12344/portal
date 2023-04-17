import React, { ReactNode, useEffect, useState } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import type { HuntDuck, HuntEgg, HuntObjects } from '$shared/types';
import { RopeStatusEnum } from '$shared/types/hunt';

import { getNearestLocation, getOffsetToNorth } from '$/browser/geolocation';
import HuntWebSocketService from '$/services/HuntWebSocketService';
import { HuntServiceContextProvider } from '$/hooks/useWebSocketHuntService';
import useCurrentGeolocation from '$/hooks/useCurrentGeolocation';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { ROPED_EGG_DISTANCE } from '$/constants';
import { ropedEggAtom, isAccountBlockedAtom } from '$/pages/DuckHuntMapPage/state';

interface Props {
    children: ReactNode | ReactNode[];
}

const HuntServiceProvider = ({ children }: Props): JSX.Element => {
    const [ducks, setDucks] = useState<HuntDuck[]>([]);
    const ropedEgg = useRecoilValue(ropedEggAtom);
    const setAccountBlocked = useSetRecoilState(isAccountBlockedAtom);
    const [eggs, setEggs] = useState<HuntEgg[]>([]);
    const [service, setService] = useState<HuntWebSocketService | null>(null);
    const {
        coords: { longitude, latitude },
    } = useCurrentGeolocation();

    const makeRopedEgg = useEffectiveCallback((egg) => {
        const { lat, lng } = getOffsetToNorth({ lat: latitude, lng: longitude }, ROPED_EGG_DISTANCE);

        return {
            ...egg,
            catchable: true,
            ropeStatus: RopeStatusEnum.NotAvailable,
            location: [lng, lat],
            realLocation: [longitude, latitude],
        };
    });

    const updateHandler = useEffectiveCallback((data: HuntObjects) => {
        if (data.isBlocked) {
            setAccountBlocked(data.isBlocked);
        }
        setDucks(data.ducks);
        setEggs(
            data.eggs.map((egg) =>
                ropedEgg?.id === egg.id
                    ? makeRopedEgg(egg)
                    : {
                          ...egg,
                          location: getNearestLocation(
                              { lng: longitude, lat: latitude },
                              egg.nearestLocations.map(([lng, lat]) => ({ lng, lat })),
                          ),
                      },
            ),
        );
    });

    useEffect(() => {
        const huntService = new HuntWebSocketService();

        const unsubscribe = huntService.subscribe(updateHandler);
        huntService.open().then(() => {
            setService(huntService);
        });

        return () => {
            huntService.close();
            unsubscribe();
        };
    }, [updateHandler]);

    useEffect(() => {
        setEggs((eggs) => eggs.map((egg) => (ropedEgg?.id === egg.id ? makeRopedEgg(egg) : egg)));
    }, [ropedEgg, setEggs, makeRopedEgg]);

    return <HuntServiceContextProvider value={{ service, ducks, eggs }}>{children}</HuntServiceContextProvider>;
};

export default HuntServiceProvider;
