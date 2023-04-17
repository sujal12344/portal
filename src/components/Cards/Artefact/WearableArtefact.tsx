import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import AbstractArtefact from './AbstractArtefact';

interface Props {
    artefact: IArtefact;
    onUse?: (artefact: IArtefact) => void;
}

const WearableArtefact = ({ artefact, onUse }: Props): JSX.Element => {
    const { t } = useTranslation();
    const use = useCallback(() => {
        onUse?.(artefact);
    }, [artefact, onUse]);

    return (
        <AbstractArtefact
            withoutLink
            artefact={artefact}
            onClick={use}
            footerButtonText={t('artefact.select_a_duck')}
        />
    );
};

export default WearableArtefact;
