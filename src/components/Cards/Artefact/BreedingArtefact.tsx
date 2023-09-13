import React from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import { ROUTES } from '$/constants';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import AbstractArtefact from './AbstractArtefact';

interface Props {
    artefact: IArtefact;
    num?: number;
}

const BreedingArtefact = ({ artefact, num }: Props): JSX.Element => {
    const { t } = useTranslation();
    const history = useHistory();

    const linkToBreeding = useEffectiveCallback(() => history.push(ROUTES.BREEDING));

    return (
        <AbstractArtefact
            artefact={artefact}
            onClick={linkToBreeding}
            footerButtonText={t('artefact.go_to_breeding')}
            num={num}
        />
    );
};

export default BreedingArtefact;
