import { useParams } from 'react-router-dom';

import { useTurtleDetailsV2 } from '$/hooks/turtle';

const useCheckLock = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { onFarming } = {} } = useTurtleDetailsV2(nftId || '');

    return !!onFarming;
};

export default useCheckLock;
