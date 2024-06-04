import { useTranslation } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import useMutariumHandler from '$/hooks/items/useMutariumItemHandler';

import AbstractArtefact from './AbstractArtefact';

interface Props {
    artefact: IArtefact;
    onUse?: (artefact: IArtefact) => Promise<void>;
    num?: number;
}

const MutariumArtefact = ({ artefact, onUse, num }: Props): JSX.Element => {
    const { t } = useTranslation();
    const use = useMutariumHandler(artefact, { onUse });

    return <AbstractArtefact num={num} artefact={artefact} footerButtonText={t('artefact.use')} onClick={use} />;
};

export default MutariumArtefact;
