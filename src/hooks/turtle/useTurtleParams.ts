import { useMemo } from 'react';

import type { ITurtleParamsFromGenotype } from '$shared/types';

import turtlesService from '$/services/api/turtles';

interface IUseTurtleParams {
    assetId: string;
    name: string;
}

const useTurtleParams = (
    details: IUseTurtleParams | undefined | null,
    options: { cacheTs?: number } = {},
): ITurtleParamsFromGenotype | undefined => {
    const { assetId, name } = details ?? {};
    const { cacheTs } = options;

    return useMemo(() => {
        if (name) {
            return turtlesService.getTurtleParametersFromGenotype(name, { assetId, cacheTs });
        }
    }, [assetId, name, cacheTs]);
};

export default useTurtleParams;
