import React from 'react';
import { Trans } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import ActionButton from './ActionButton';

interface Props {
    artefact: IArtefact;
}

const CooldownButton = ({ artefact }: Props): JSX.Element => (
    <ActionButton color="secondary" disabled>
        <Trans i18nKey="artefact.cooldown" values={{ cooldown: artefact.cooldown }} />
    </ActionButton>
);

export default CooldownButton;
