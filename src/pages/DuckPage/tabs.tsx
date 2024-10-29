import { WithHuntParams } from '$shared/types';
import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';
import { WithRentalParams } from '$shared/types/hunt';

import { EDuckTabs } from '$/types/duck';

import TabDuckRent from './smarties/TabDuckRent';
import TabFarming from './smarties/TabFarming';
import TabHunt from './smarties/TabHunt';
import TabMain from './smarties/TabMain';
import TabMakeABid from './smarties/TabMakeABid';
import TabRebirth from './smarties/TabRebirth';
import TabSend from './smarties/TabSend';
import TabTrade from './smarties/TabTrade';
import TabVeggFarming from './smarties/TabVeggFarming';
import TabWars from './smarties/TabWars';

type Prop = IDuckDetailsV2 & WithHuntParams & WithRentalParams & IDuckDetailsLocked;

const TABS = (data: Prop): Record<EDuckTabs, JSX.Element> => ({
    [EDuckTabs.MAIN]: <TabMain data={data} />,
    [EDuckTabs.HUNT]: <TabHunt data={data} />,
    [EDuckTabs.WARS]: <TabWars owner={data.owner} />,
    [EDuckTabs.SEND]: <TabSend data={data} />,
    [EDuckTabs.FARMING]: <TabFarming owner={data.owner} />,
    [EDuckTabs.VEGG_FARMING]: <TabVeggFarming data={data} />,
    [EDuckTabs.TRADE]: <TabTrade owner={data.owner} />,
    [EDuckTabs.REBIRTH]: <TabRebirth data={data} />,
    [EDuckTabs.MAKE_A_BID]: <TabMakeABid />,
    [EDuckTabs.RENT]: <TabDuckRent owner={data.owner} />,
});

export default TABS;
