import { log } from '$shared/services/log';

import ItemImageGenerator from './items/ItemImageGenerator';
import wrapper from './wrapper';

const generateItem = (name: string): string => {
    const itemImageGenerator = new ItemImageGenerator(name);
    const isLarge = itemImageGenerator.isLargeItem();
    const viewBox = isLarge ? '0 0 510.24 595.28' : '0 0 368.5 368.5';

    try {
        return wrapper({
            viewBox,
            contents: itemImageGenerator.getContents(),
            styles: itemImageGenerator.getStyles(),
        });
    } catch (e) {
        log('[ERROR][ITEM_IMAGE_GENERATION]', e);
        return wrapper({ viewBox });
    }
};

export default generateItem;
