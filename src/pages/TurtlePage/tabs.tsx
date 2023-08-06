import React from 'react';

import { EDuckTabs } from '$/types/duck';

import TabMain from './smarties/TabMain';
import TabSend from './smarties/TabSend';
import TabFarming from './smarties/TabFarming';

const TABS = {
    [EDuckTabs.MAIN]: <TabMain />,
    [EDuckTabs.SEND]: <TabSend />,
    [EDuckTabs.FARMING]: <TabFarming />,
};

export default TABS;
