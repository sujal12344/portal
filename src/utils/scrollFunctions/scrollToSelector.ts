import { SCROLL_DURATION } from '$/constants';

import scrollToCoordinate from './scrollToCoordinate';

interface IScrollToSelector {
    selector: string;
    duration?: number;
    offset?: number;
    alignTo?: 'top' | 'bottom';
}

const scrollToSelector = ({
    selector,
    duration = SCROLL_DURATION,
    offset = 0,
    alignTo = 'top',
}: IScrollToSelector): void => {
    const target = document.querySelector(selector);

    if (target) {
        let coordinate = 0;
        const { top, height } = target.getBoundingClientRect();

        if (alignTo === 'top') {
            coordinate = top + window.scrollY - offset;
        }

        if (alignTo === 'bottom') {
            coordinate = top + height + window.scrollY - window.innerHeight + offset;
        }

        scrollToCoordinate({ coordinate, duration });
    }
};

export default scrollToSelector;
