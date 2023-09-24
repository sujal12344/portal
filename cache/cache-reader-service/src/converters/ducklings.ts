const GENERATIONS = {
    G: 1,
    H: 2,
    I: 3,
    K: 4,
    L: 5,
    M: 6,
    N: 7,
    O: 8,
};

const convertGrown = <T extends Partial<{ grownByTx?: string }>>({
    grownByTx,
    ...rest
}: T): Omit<T, 'grownByTx'> & { grown: boolean } => ({
    ...rest,
    grown: !!grownByTx,
});

const convertLevel = <
    T extends Partial<{ generation: string; level: number; startPercentage: number; issuedByFeedCall: boolean }>,
>(
    duckling: T,
): T & { growth: number } => {
    const { generation, level, issuedByFeedCall, startPercentage } = duckling;

    if (generation !== 'G') {
        return { ...duckling, growth: level / 1e8 };
    }

    if (level) {
        return { ...duckling, growth: level / 1e14 };
    }

    if (issuedByFeedCall && startPercentage === 0) {
        return { ...duckling, level: 0, growth: 0 };
    }
    const percentage = startPercentage || 5;

    return {
        ...duckling,
        level: percentage * 1e14,
        growth: percentage,
    };
};

const convertFeedNeeded =
    (adultDucklingsCount: number) =>
    <T extends { generation: string }>(duckling: T): T & { feedNeeded: number } => {
        if (duckling.generation !== 'G') {
            return {
                ...duckling,
                feedNeeded: GENERATIONS[duckling.generation] * 10,
            };
        }

        return {
            ...duckling,
            feedNeeded: Math.max(parseFloat((19 + Math.pow(adultDucklingsCount, 0.8)).toFixed(2)), 100),
        };
    };

const injectGrownInto =
    (grownIntoDuckProps?: { assetId: string }) =>
    <T extends {}>(duckling: T): T & { grownInto?: string } =>
        grownIntoDuckProps ? { ...duckling, grownInto: grownIntoDuckProps.assetId } : duckling;

export const convertProps =
    (additionalParams: { adultDucklingsCount: number; grownIntoDuckProps?: { assetId: string } }) =>
    <
        T extends {
            grownByTx?: string;
            generation: string;
            level: number;
            startPercentage: number;
            issuedByFeedCall: boolean;
        },
    >(
        duckling: T,
    ): Omit<T, 'grownByTx'> & { grown: boolean; growth: number; feedNeeded: number; grownInto?: string } =>
        convertLevel(
            convertGrown(
                convertFeedNeeded(additionalParams.adultDucklingsCount)(
                    injectGrownInto(additionalParams.grownIntoDuckProps)(duckling),
                ),
            ),
        );
