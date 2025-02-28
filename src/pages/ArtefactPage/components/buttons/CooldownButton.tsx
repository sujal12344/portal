import { Trans } from 'react-i18next';

import type { ArtefactCooldown } from '$shared/types';

import ActionButton from './ActionButton';

interface Props {
    artefactCooldown: number;
}

const CooldownButton = ({ artefactCooldown = 0 }: Props): JSX.Element => (
    <ActionButton color="secondary" disabled>
        <Trans i18nKey="artefact.cooldown" values={{ cooldown: artefactCooldown }} />
    </ActionButton>
);

export default CooldownButton;
