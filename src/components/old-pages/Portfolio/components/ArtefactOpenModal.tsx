import React, { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import withReactContent, { ReactSweetAlert } from 'sweetalert2-react-content';
import Swal from 'sweetalert2';

import transactionService from '$/services/api/transaction';
import artefactService from '$/services/api/artefact';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

const SwalWithReact = withReactContent(Swal);

interface Props {
    onOpen?: () => void;
    afterOpen: () => void;
    txId: string;
    boxId: string;
    address: string;
}

interface IArtefact {
    title: string;
    description: string;
    img: string;
}

const ArtefactOpenModalBody: FC<Props> = ({ onOpen, afterOpen, txId, boxId, address }) => {
    const [artefact, setArtefact] = useState<IArtefact | null>(null);
    const { t } = useTranslation();
    const safeAfterOpen = useEffectiveCallback(() => afterOpen());

    useEffect(() => {
        transactionService
            .waitForTx(txId)
            .then(async () => {
                const artefactTypeFromBox = await artefactService.getArtefactTypeFromBox(address, boxId);
                const lowerCaseType = artefactTypeFromBox?.replace('-', '_').toLowerCase();

                if (!artefactTypeFromBox) {
                    return;
                }

                setArtefact({
                    title: t(`artefacts.types.${lowerCaseType}.title`),
                    description: t(`artefacts.types.${lowerCaseType}.description`),
                    img: artefactService.getItemImage(artefactTypeFromBox),
                });
                if (onOpen) onOpen();
                safeAfterOpen();
            })
            .catch((e) => console.error(e));
    }, [address, safeAfterOpen, boxId, onOpen, t, txId]);

    return (
        <div className="lootbox-modal">
            {artefact ? (
                <>
                    <div
                        className="lootbox-img lootbox-img_opened"
                        style={{ backgroundImage: `url(${artefact.img})` }}
                    />
                    <div className="lootbox-text">{t('lootbox.you_got', { v: artefact.title })}</div>
                    <div className="lootbox-text_desc">{artefact.description}</div>
                </>
            ) : (
                <>
                    <div className="lootbox-img_open" />
                    <div className="lootbox-text">{t('lootbox.opening')}</div>
                    <button type="button" disabled className="btn btn-primary btn-lg">
                        Wait
                    </button>
                </>
            )}
        </div>
    );
};

class ArtefactOpenModal {
    public static fire(props: Props): Promise<void | (typeof Swal & ReactSweetAlert)> {
        const curtain = document.createElement('div');
        curtain.classList.add('lootbox-curtain');

        const onOpen = () => {
            document.querySelector('.lootbox-open-modal')?.appendChild(curtain);
        };

        return SwalWithReact.fire({
            title: '',
            html: (
                <ArtefactOpenModalBody
                    onOpen={onOpen}
                    afterOpen={props.afterOpen}
                    txId={props.txId}
                    address={props.address}
                    boxId={props.boxId}
                />
            ),
            showCloseButton: true,
            showLoaderOnConfirm: false,
            showConfirmButton: false,
            customClass: {
                container: 'swal-modal-footer-blue-center lootbox-open-modal',
                popup: 'pl-2 pr-2 pt-2 pb-4',
            },
        }).then(() => {
            curtain.remove();
        });
    }
}

export default ArtefactOpenModal;
