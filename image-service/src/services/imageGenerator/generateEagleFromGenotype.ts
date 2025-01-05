import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths } from '../../types/animals';
import EaglesImageGenerator from '../EaglesImageGenerator';
import StakeItemImageGenerator from '../StakeItemImageGenerator';

const wrapper = ({
    contents = '',
    styles = '',
    grayscale = false,
}: {
    styles?: string;
    contents?: string;
    grayscale?: boolean;
}): string => `<?xml version="1.0" encoding="utf-8"?>
<svg
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    xmlns:xlink="http://www.w3.org/1999/xlink"
    x="0px"
    y="0px"
    viewBox="0 0 510.24 595.28"
    style="enable-background:new 0 0 510.24 595.28;${grayscale ? 'filter: grayscale(1);' : ''}"
    xml:space="preserve"
>
<style type="text/css">
${styles}
</style>
${contents}
</svg>
`;

const generateEagleFromGenotype = (
    eagleGenotype: string,
    options: {
        stakeItemColor?: string;
        world?: Worlds;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): string => {
    const { stakeItemColor, grayscale } = options;

    try {
        const stakeItemProperties = new StakeItemImageGenerator({
            animalGenotype: eagleGenotype,
            stakingItemColor: stakeItemColor,
            animalPath: AnimalPaths.EAGLE,
        }).getProperties();

        const eagleImageGenerator = new EaglesImageGenerator(eagleGenotype, {
            ...options,
            stakingItemProperties: stakeItemProperties,
        });
        const styles = eagleImageGenerator.getComputedStyles();
        const contents = eagleImageGenerator.getComputedAnimal();

        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log('[ERROR][EAGLE_IMAGE_GENERATION]', e);

        return wrapper({});
    }
};

export default generateEagleFromGenotype;
