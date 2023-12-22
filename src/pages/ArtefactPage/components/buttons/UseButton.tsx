import React from 'react';
import { Trans } from 'react-i18next';
import { Link, generatePath } from 'react-router-dom';

import { ROUTES } from '$/constants';
import artefactService from '$/services/api/artefact';
import useAuth from '$/hooks/useAuth';

import usePageData from '../../hooks/usePageData';
import ActionButton from './ActionButton';
import StakeButton from './StakeButton';
import CooldownButton from './CooldownButton';
import UseItemOnAccountButton from './UseItemOnAccountButton';
import UseShakeItButton from './UseShakeItButton';

const UseButton = (): JSX.Element | null => {
    const { userAddress } = useAuth();
    const { artefact: item } = usePageData();

    if (!item || item.owner !== userAddress) {
        return null;
    }

    if (artefactService.isInCooldown(item)) {
        return <CooldownButton artefact={item} />;
    }

    if (artefactService.isStakeable(item.type)) {
        return <StakeButton artefact={item} />;
    }

    if (artefactService.isBreeding(item.type)) {
        return (
            <Link
                to={generatePath(ROUTES.DUCKLINGS, {
                    address: userAddress,
                })}
            >
                <ActionButton color="secondary">
                    <Trans i18nKey="artefact.go_to_breeding" />
                </ActionButton>
            </Link>
        );
    }

    if (artefactService.isUsableOnAccount(item.type)) {
        return <UseItemOnAccountButton artefact={item} />;
    }

    if (item.type === 'ART-SNW_GLBES') {
        return <UseShakeItButton />;
    }
    return (
        <ActionButton color="secondary" disabled>
            <Trans i18nKey="artefact.use" />
        </ActionButton>
    );
};

export default UseButton;
