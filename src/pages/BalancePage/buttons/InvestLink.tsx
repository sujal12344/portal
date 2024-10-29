import { useMemo } from 'react';

import ROUTES from '$/constants/routes';
import getUrl from '$/utils/getUrl';

import MainActionButton from './MainActionButton';

interface Props {
    contract: string;
}

const InvestLink = ({ contract }: Props): JSX.Element => {
    const url = useMemo(() => getUrl(ROUTES.COLLECTIVE_FARMS, { query: { invest: contract } }), [contract]);

    return <MainActionButton title="balance.buttons.invest" href={url} />;
};

export default InvestLink;
