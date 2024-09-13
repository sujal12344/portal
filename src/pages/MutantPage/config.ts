import { IMutantDetails, IMutantParamsFromGenotype } from '$shared/types';
import { TTagsMutantData } from '$shared/types/mutants';

export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: IMutantDetails;
    parameters: IMutantParamsFromGenotype;
}): TTagsMutantData => {
    const { bgColor, generationName, generationNumber } = parameters;

    return {
        assetDetails: data.assetDetails,
        bgColor,
        generationName,
        generationNumber,
    };
};
