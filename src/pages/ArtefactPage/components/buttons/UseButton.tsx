import { Trans } from 'react-i18next';
import { generatePath, Link } from 'react-router-dom';

import { SHAKEABLE_ITEMS_GROUP } from '$shared/constants';

import { ROUTES } from '$/constants';
import useAuth from '$/hooks/useAuth';
import artefactService from '$/services/api/artefact';

import usePageData from '../../hooks/usePageData';
import ActionButton from './ActionButton';
import CooldownButton from './CooldownButton';
import StakeButton from './StakeButton';
import UseItemOnAccountButton from './UseItemOnAccountButton';
import UseShakeItButton from './UseShakeItButton';

const UseButton = (): JSX.Element | null => {
    const { userAddress } = useAuth();
    const { artefact: item, artefactCooldown } = usePageData();

    if (!item) return null;

    switch (true) {
        case item.owner !== userAddress:
            return null;

        case typeof artefactCooldown !== 'undefined' && artefactCooldown.isInCooldown:
            return <CooldownButton artefactCooldown={artefactCooldown?.estimatedCooldownTime as number} />;

        case artefactService.isStakeable(item.name):
            return <StakeButton artefact={item} />;

        case artefactService.isBreeding(item.name) && !(item.type === 'ART-FIXGENE' || item.type === 'ART-FREEGENE'):
            return (
                <Link
                    to={generatePath(ROUTES.DUCKLINGS, {
                        address: userAddress,
                        tab: 'all',
                        page: '1',
                    })}
                >
                    <ActionButton color="secondary">
                        <Trans i18nKey="artefact.go_to_breeding" />
                    </ActionButton>
                </Link>
            );

        case artefactService.isUsableOnAccount(item.name):
            return <UseItemOnAccountButton artefact={item} />;

        case Object.keys(SHAKEABLE_ITEMS_GROUP).includes(item.name):
            return <UseShakeItButton />;
    }

    return null;
};

export default UseButton;
