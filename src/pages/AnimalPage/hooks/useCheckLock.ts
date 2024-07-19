import { useParams } from 'react-router-dom';

import { useTurtleDetails } from '$/hooks/turtle';

const useCheckLock = (): boolean => {
    const { nftId } = useParams<{ nftId: string }>();

    const { data: { onFarming } = {} } = useTurtleDetails(nftId);

    return !!onFarming;
};

export default useCheckLock;
