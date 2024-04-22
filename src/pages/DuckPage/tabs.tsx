import React from 'react';

import { EDuckTabs } from '$/types/duck';

import TabMain from './smarties/TabMain';
import TabWars from './smarties/TabWars';
import TabSend from './smarties/TabSend';
import TabLegacyFarming from './smarties/TabLegacyFarming';
import TabMetarace from './smarties/TabMetarace';
import TabTrade from './smarties/TabTrade';
import TabRebirth from './smarties/TabRebirth';
import TabMakeABid from './smarties/TabMakeABid';
import TabHunt from './smarties/TabHunt';
import TabDuckRent from './smarties/TabDuckRent';
import TabVeggFarming from './smarties/TabVeggFarming';
import TabFarming from './smarties/TabFarming';

const TABS = {
    [EDuckTabs.MAIN]: <TabMain />,
    [EDuckTabs.HUNT]: <TabHunt />,
    [EDuckTabs.WARS]: <TabWars />,
    [EDuckTabs.SEND]: <TabSend />,
    [EDuckTabs.FARMING]: <TabFarming />,
    [EDuckTabs.LEGACY_FARMING]: <TabLegacyFarming />,
    [EDuckTabs.VEGG_FARMING]: <TabVeggFarming />,
    [EDuckTabs.TRADE]: <TabTrade />,
    [EDuckTabs.REBIRTH]: <TabRebirth />,
    [EDuckTabs.METARACE]: <TabMetarace />,
    [EDuckTabs.MAKE_A_BID]: <TabMakeABid />,
    [EDuckTabs.RENT]: <TabDuckRent />,
};

export default TABS;
