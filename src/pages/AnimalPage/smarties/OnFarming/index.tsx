import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { checkTooLittleToClaim, getToClaim } from '$/utils/ducks';
import useAnimalDetailsV2 from '$/hooks/animals/useAnimalDetailsV2';

import Statistics from '../../../DuckPage/components/Statistics';
import ContentBlock from '../../../DuckPage/components/ContentBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import useUnstakeHandler from './hooks/useUnstakeHandler';
import { getStatistics } from './config';
import st from './OnFarming.module.scss';
import useClaimHandlers from './hooks/useClaimHandlers';

interface PropsOnFarming {
    animal: AnimalType;
    toClaim: number | undefined;
    refetch: () => void;
}
const OnFarming: FC<PropsOnFarming> = ({ animal, toClaim, refetch }) => {
    const animalName = animal.toLowerCase();
    const { nftId } = useRouteParams(ROUTES.TURTLE);
    const { t } = useTranslation();

    const { data } = useAnimalDetailsV2(nftId, animal);

    const handleClaim = useClaimHandlers(refetch);
    const handleUnstake = useUnstakeHandler(animal);

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(animal);

    if (!data) {
        return null;
    }

    return (
        <div className={st.content}>
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    {t('duckpage.main_tab.on_farming.title')}
                </Title>

                <Statistics items={getStatistics({ data, t })} />
            </ContentBlock>

            {isOwnedByCurrentAddress && (
                <>
                    <Button
                        fluid
                        disabled={checkTooLittleToClaim(getToClaim(toClaim))}
                        className={st.btn}
                        size="big"
                        onClick={handleClaim}
                    >
                        {t(`${animalName}_page.main_tab.on_farming.claim_btn`, {
                            value: (getToClaim(toClaim) / 1e6).toFixed(4),
                        })}
                    </Button>
                    <Button fluid className={st.btn} color="darkGray" size="big" onClick={handleUnstake}>
                        {t('duckpage.main_tab.on_farming.unstake_btn')}
                    </Button>
                </>
            )}
        </div>
    );
};

export default OnFarming;
