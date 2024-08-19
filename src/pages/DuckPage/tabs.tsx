import React from 'react';

import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';
import { WithHuntParams } from '$shared/types';
import { WithRentalParams } from '$shared/types/hunt';

import { EDuckTabs } from '$/types/duck';

import TabMain from './smarties/TabMain';
import TabWars from './smarties/TabWars';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';
import TabRebirth from './smarties/TabRebirth';
import TabMakeABid from './smarties/TabMakeABid';
import TabHunt from './smarties/TabHunt';
import TabDuckRent from './smarties/TabDuckRent';
import TabVeggFarming from './smarties/TabVeggFarming';
import TabFarming from './smarties/TabFarming';

type Prop = IDuckDetailsV2 & WithHuntParams & WithRentalParams & IDuckDetailsLocked;

const TABS = (data: Prop): Record<EDuckTabs, JSX.Element> => ({
    [EDuckTabs.MAIN]: <TabMain data={data} />,
    [EDuckTabs.HUNT]: <TabHunt data={data} />,
    [EDuckTabs.WARS]: <TabWars />,
    [EDuckTabs.SEND]: <TabSend data={data} />,
    [EDuckTabs.FARMING]: <TabFarming />,
    [EDuckTabs.VEGG_FARMING]: <TabVeggFarming data={data} />,
    [EDuckTabs.TRADE]: <TabTrade />,
    [EDuckTabs.REBIRTH]: <TabRebirth data={data} />,
    [EDuckTabs.MAKE_A_BID]: <TabMakeABid />,
    [EDuckTabs.RENT]: <TabDuckRent />,
});

export default TABS;
