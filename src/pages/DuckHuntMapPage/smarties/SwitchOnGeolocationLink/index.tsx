import { DuckHuntLinks } from '$shared/utils/links';

import Button from '$/components/common/Button';

import st from './SwitchOnGeolocationLink.module.scss';

const SwitchOnGeolocationLink = (): JSX.Element => (
    <Button external className={st.link} color="yellow" href={DuckHuntLinks.HowToCatchEggs}>
        How to switch it on?
    </Button>
);

export default SwitchOnGeolocationLink;
