// eslint-disable-next-line import/prefer-default-export
export function calculateRopePrice(
    distance: number,
    {
        ropeMaxPrice = 0.1,
        ropeMaxDistance = 1000,
        ropeMinDistance = 50,
    }: { ropeMaxPrice?: number; ropeMaxDistance?: number; ropeMinDistance?: number } = {},
): number {
    const price = ropeMaxPrice * ((distance - ropeMinDistance) / ropeMaxDistance) ** 0.6;
    return parseFloat(price.toFixed(4));
}
