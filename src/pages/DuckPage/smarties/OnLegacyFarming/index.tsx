import React, { FC } from 'react';
import { Redirect } from 'react-router';

import { ROUTES } from '$/constants';
import { useRouteParams } from '$/hooks/react-router';
import { useDuckDetails } from '$/hooks/duck';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { EDuckTabs } from '$/types/duck';
import getUrl from '$/utils/getUrl';

import ContentBlock from '../../components/ContentBlock';
import { useOwnedByCurrentAddress } from '../../hooks';
import useUnstakeHandler from './hooks/useUnstakeHandler';
import st from './OnLegacyFarming.module.scss';

const OnLegacyFarming: FC = () => {
    const { nftId } = useRouteParams(ROUTES.DUCK);

    const { data } = useDuckDetails(nftId);
    const handleUnstake = useUnstakeHandler();

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();

    if (!data) {
        return null;
    }
    if (data.onLegacyFarming === false) {
        return <Redirect to={getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.MAIN })} />;
    }

    return (
        <div className={st.content}>
            <ContentBlock>
                <Title as="h3" size="h3" className={st.title}>
                    LEGACY FARMING PLEASE UNSTAKE
                </Title>
            </ContentBlock>
            {isOwnedByCurrentAddress && (
                <Button fluid className={st.btn} color="darkGray" size="big" onClick={handleUnstake}>
                    CLAIM AND UNSTAKE
                </Button>
            )}
        </div>
    );
};

export default OnLegacyFarming;
