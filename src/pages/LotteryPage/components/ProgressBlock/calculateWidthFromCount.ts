import { IProgressItem } from './progressItems';

export default (count: number, progressItems: IProgressItem[]): string => {
    const blocksCount = progressItems.length - 1;
    const largerItemIndex = progressItems.findIndex((item) => item.id > count);
    if (largerItemIndex === -1) {
        return '100%';
    }
    const previousItemIndex = largerItemIndex - 1;
    const fullBlocksWidth = (100 / blocksCount) * previousItemIndex;
    const distanceToNextItem = progressItems[largerItemIndex].id - progressItems[previousItemIndex].id;
    const distanceFromCurrentItem = count - progressItems[previousItemIndex].id;
    const percentageOfDistance = (distanceFromCurrentItem / distanceToNextItem) * 100;
    const additionalWidth = ((100 / blocksCount) * percentageOfDistance) / 100;
    return `${fullBlocksWidth + additionalWidth}%`;
};
