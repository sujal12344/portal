import type { IArtefact } from '$shared/types';

import artefactService from '$/services/api/artefact';

import StakableArtefact from './StakableArtefact';
import UsableOnDuckArtefact from './UsableOnDuckArtefact';
import UsableOnAccountArtefact from './UsableOnAccountArtefact';
import BreedingArtefact from './BreedingArtefact';
import NoUseArtefact from './NoUseArtefact';
import ArtefactInCooldown from './ArtefactInCooldown';
import WearableArtefact from './WearableArtefact';

interface Props {
    artefact: IArtefact;
    onUse?: (artefact: IArtefact) => Promise<void>;
}

const Artefact = ({ artefact, onUse }: Props): JSX.Element => {
    const { type } = artefact;

    if (artefactService.isInCooldown(artefact)) {
        return <ArtefactInCooldown artefact={artefact} />;
    }

    if (artefactService.isStakeable(type)) {
        return <StakableArtefact artefact={artefact} onUse={onUse} />;
    }

    if (artefactService.isWearable(type)) {
        return <WearableArtefact artefact={artefact} onUse={onUse} />;
    }

    if (artefactService.isUsableOnDuck(type)) {
        return <UsableOnDuckArtefact artefact={artefact} onUse={onUse} />;
    }

    if (artefactService.isUsableOnAccount(type)) {
        return <UsableOnAccountArtefact artefact={artefact} onUse={onUse} />;
    }

    if (artefactService.isBreeding(type)) {
        return <BreedingArtefact artefact={artefact} />;
    }

    return <NoUseArtefact artefact={artefact} />;
};

export default Artefact;
