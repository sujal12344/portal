import Button from '$/components/common/Button';

import st from './SwitchOnGeolocationLink.module.scss';

const SWITCH_ON_GEOLOCATION_LINK = 'https://wavesducks.notion.site/Location-8a8ad074655e4c74824a6d0a967791e1';

const SwitchOnGeolocationLink = (): JSX.Element => (
    <Button external className={st.link} color="yellow" href={SWITCH_ON_GEOLOCATION_LINK}>
        How to switch it on?
    </Button>
);

export default SwitchOnGeolocationLink;
