import React, { useMemo } from 'react';

import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';

import MainActionButton from './MainActionButton';

interface Props {
    contract: string;
}

const InvestLink = ({ contract }: Props): JSX.Element => {
    const url = useMemo(() => getUrl(ROUTES.COLLECTIVE_FARMS, { query: { invest: contract } }), [contract]);

    return <MainActionButton title="balance.buttons.invest" href={url} />;
};

export default InvestLink;
