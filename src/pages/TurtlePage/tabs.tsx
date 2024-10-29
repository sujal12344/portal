import { EDuckTabs } from '$/types/duck';

import TabFarming from './smarties/TabFarming';
import TabMain from './smarties/TabMain';
import TabRebirth from './smarties/TabRebirth';
import TabSend from './smarties/TabSend';

const TABS = {
    [EDuckTabs.MAIN]: <TabMain />,
    [EDuckTabs.SEND]: <TabSend />,
    [EDuckTabs.FARMING]: <TabFarming />,
    [EDuckTabs.REBIRTH]: <TabRebirth />,
};

export default TABS;
