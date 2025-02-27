import { useMemo, VFC } from 'react';

import type { IArtefactV2 } from '$shared/types';

import AbstractArtefactV2 from '$/components/Cards/Artefact/AbstractArtefactV2';

interface Props {
    artefact: IArtefactV2;
    disableForm: boolean;
    onSelect: (artefact: IArtefactV2) => Promise<void>;
    isPageWithNoParams?: boolean;
}

const ArtefactCard: VFC<Props> = ({ artefact, disableForm, onSelect, isPageWithNoParams }) => {
    const selectArtefact = useMemo(() => {
        if (disableForm) {
            return;
        }

        return async () => onSelect(artefact);
    }, [artefact, disableForm, onSelect]);

    return (
        <AbstractArtefactV2
            withoutLink
            key={artefact.assetId}
            disabled={disableForm}
            footerButtonText="Select"
            artefact={artefact}
            onClick={selectArtefact}
            isPageWithNoParams={isPageWithNoParams}
        />
    );
};

export default ArtefactCard;
