import React from 'react';

import ToggleBlock from '$/components/ToggleBlock';
import useBabyDuckDetails from '$/hooks/baby-ducks/useBabyDuckDetails';

interface Props {
    nftId: string;
}

const Header = ({ nftId }: Props): JSX.Element => {
    const { data: duckling } = useBabyDuckDetails(nftId);
    const { givenName = '', description = '' } = duckling ?? {};

    return (
        <ToggleBlock title={givenName} size="max">
            {/* eslint-disable-next-line react/no-danger */}
            <span dangerouslySetInnerHTML={{ __html: description }} />
        </ToggleBlock>
    );
};

export default Header;
