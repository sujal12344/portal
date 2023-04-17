import React from 'react';

import type { IArtefact } from '$shared/types';

import AbstractArtefact from './AbstractArtefact';

interface Props {
    artefact: IArtefact;
}

const NoUseArtefact = ({ artefact }: Props): JSX.Element => <AbstractArtefact artefact={artefact} />;

export default NoUseArtefact;
