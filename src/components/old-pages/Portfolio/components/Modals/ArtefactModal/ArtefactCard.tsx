import { useMemo, VFC } from 'react';

import type { IArtefact } from '$shared/types';

import { AbstractArtefact } from '$/components/Cards';

interface Props {
    artefact: IArtefact;
    disableForm: boolean;
    onSelect: (artefact: IArtefact) => Promise<void>;
    isPageWithNoParams?: boolean;
}

const ArtefactCard: VFC<Props> = ({ artefact, disableForm, onSelect, isPageWithNoParams }) => {
    const selectArtefact = useMemo(() => {
        if (disableForm) {
            return;
        }

        return () => onSelect(artefact);
    }, [artefact, disableForm, onSelect]);

    return (
        <AbstractArtefact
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
