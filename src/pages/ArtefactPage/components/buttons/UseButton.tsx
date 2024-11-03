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
    const { artefact: item } = usePageData();

    if (!item) return null;

    switch (true) {
        case item.owner !== userAddress:
            return null;

        case artefactService.isInCooldown(item):
            return <CooldownButton artefact={item} />;

        case artefactService.isStakeable(item.type):
            return <StakeButton artefact={item} />;

        case artefactService.isBreeding(item.type) && !(item.type === 'ART-FIXGENE' || item.type === 'ART-FREEGENE'):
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

        case artefactService.isUsableOnAccount(item.type):
            return <UseItemOnAccountButton artefact={item} />;

        case Object.keys(SHAKEABLE_ITEMS_GROUP).includes(item.type):
            return <UseShakeItButton />;
    }

    return null; /* (
        <ActionButton color="secondary" disabled>
            <Trans i18nKey="artefact.use" />
        </ActionButton>
    ); */
};

export default UseButton;
