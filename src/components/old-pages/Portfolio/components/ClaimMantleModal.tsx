import React, { FC, useEffect, useState } from 'react';
import withReactContent, { ReactSweetAlert } from 'sweetalert2-react-content';
import Swal from 'sweetalert2';
import { Alert } from 'reactstrap';

import type { ICollectiveFarms } from '$shared/types';

import { authService } from '$/services/authentication';
import collectiveFarmService from '$/services/api/collective-farm';
import transactionService from '$/services/api/transaction';
import { showErrorMessage } from '$/services/utils';
import { BuyCard } from '$/components/Cards';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

const SwalWithReact = withReactContent(Swal);

interface ArtefactOpenModalBody {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    t: any;
    afterClaim: (type: string) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    auth: any;
}

const ClaimMantleModalBody: FC<ArtefactOpenModalBody> = ({ t, afterClaim, auth }) => {
    const [farms, setFarms] = useState<ICollectiveFarms[]>([]);

    useEffect(() => {
        collectiveFarmService
            .getActiveCollectiveFarms()
            .then(async (farms) => {
                setFarms(farms);
            })
            .catch((e) => console.error(e));
    }, []);

    const sendTx = useEffectiveCallback(async (type: string, assetId: string) => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.claimFreeMantle,
                auth.type,
                type,
                assetId,
            );
            await waitForTransaction();
            afterClaim(type);
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <div>
            <Alert color="primary" className="text-center">
                Congratulations! You have won a free 2nd level Mantle in swop.fi burning event! <br /> <br /> Claim
                mantle <br />
                or 0.02 tokens of any collective farm!
            </Alert>

            <BuyCard
                buttonText="Claim"
                img="./ducks/small-mantle-icon.svg"
                text="2nd level mantle gives higher income to your Jeduck in Duck Wars"
                title="Mantle – level 2"
                onClick={() => sendTx('mantle', '')}
            />

            <div className="or-divider-general mb-4">or</div>
            <div className="text-center text-white mb-2">Choose a collective farm you want to get LP tokens from.</div>
            <table className="text-left table table-striped table-dark table-hover">
                <tbody>
                    {farms
                        .sort((a, b) => a.title.localeCompare(b.title))
                        .map((farm) => (
                            <tr
                                className="cursor-pointer"
                                key={farm.contract}
                                onClick={() => {
                                    sendTx('token', farm.shareAssetId);
                                }}
                            >
                                <td className="d-flex" style={{ padding: '0.5rem', lineHeight: '32px' }}>
                                    <div
                                        className="farm-image thumbnail"
                                        style={{ backgroundImage: `url(${farm.cover})` }}
                                    />
                                    {farm.title}
                                </td>
                            </tr>
                        ))}
                </tbody>
            </table>
        </div>
    );
};

class ClaimMantleModal {
    public static fire(props: ArtefactOpenModalBody): Promise<void | (typeof Swal & ReactSweetAlert) | null> {
        return SwalWithReact.fire({
            title: 'Claim your free Mantle!',
            html: <ClaimMantleModalBody t={props.t} auth={props.auth} afterClaim={props.afterClaim} />,
            showCloseButton: true,
            showLoaderOnConfirm: false,
            showConfirmButton: false,
            customClass: {
                container: '',
                popup: 'pl-2 pr-2 pt-2 pb-4',
            },
        }).then(() => null);
    }
}

export default ClaimMantleModal;
