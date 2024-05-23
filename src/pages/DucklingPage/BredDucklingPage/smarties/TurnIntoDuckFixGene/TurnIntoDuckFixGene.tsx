import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { Trans } from 'react-i18next';
import { useMemo, useState } from 'react';

import { IArtefact } from '$shared/types';

import Button from '$/components/common/Button';
import { useRouteParams } from '$/hooks/react-router';
import { ROUTES } from '$/constants';
import useActiveBreedingList from '$/hooks/baby-ducks/useActiveBreedingList';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';
import useTurningIntoDuckTimer from '$/hooks/baby-ducks/useTurningIntoDuckTimer';
import useAuth from '$/hooks/useAuth';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import Spinner from '$/components/common/Spinner';

import st from './TurnIntoDuckFixGene.module.scss';
import ApplyBreedingVaccineModalContent from './hooks/ApplyBreedingVaccineModalContent';

interface Props {
    item: IArtefact;
}
const TurnIntoDuckFixGene = ({ item }: Props): JSX.Element | null => {
    const [isLoading, setIsLoading] = useState(false);
    const { nftId } = useRouteParams(ROUTES.DUCKLING);
    const { authType, userAddress } = useAuth();
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { data: activeBreedingList } = useActiveBreedingList();
    const { assetId: ducklingId = '', blacklisted } = duckling ?? {};
    const { timer, cooldownIsLoading, timerIsFinished } = useTurningIntoDuckTimer(nftId);
    const txId = activeBreedingList?.getByValue(ducklingId);
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const buttonContent = useMemo(() => {
        if (isLoading || cooldownIsLoading) {
            return <Spinner />;
        }
        if (!timerIsFinished) {
            return timer;
        }

        return <Trans i18nKey="duckling_page.turn_into_duck_with_fixgene" />;
    }, [cooldownIsLoading, isLoading, timer, timerIsFinished]);
    const turnDucklingIntoDuckFixGene = () => {
        if (txId == null || blacklisted || !timerIsFinished) {
            return;
        }
        const fixGeneSwal = withReactContent(Swal);
        fixGeneSwal
            .fire({
                html: (
                    <ApplyBreedingVaccineModalContent
                        activeBreedingTx={txId}
                        item={item}
                        ducklingId={nftId}
                        authType={authType}
                        userAddress={userAddress}
                        extraFee={extraFee}
                    />
                ),
                showCloseButton: true,
                showConfirmButton: false,
                customClass: { closeButton: 'btn-close-modal' },
            })
            .then((result) => {
                if (result?.dismiss === Swal?.DismissReason?.close) {
                    setIsLoading(false);
                }
            });
        setIsLoading(true);
    };

    return (
        <div className={st.wrapper}>
            <Button
                fluid
                className="mt-3 text-center font-size-13"
                onClick={turnDucklingIntoDuckFixGene}
                disabled={isLoading || cooldownIsLoading || !timerIsFinished}
            >
                {buttonContent}
            </Button>
        </div>
    );
};

export default TurnIntoDuckFixGene;
