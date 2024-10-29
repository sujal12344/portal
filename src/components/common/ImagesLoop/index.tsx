import cn from 'classnames';
import { VFC } from 'react';

import useImagesCarousel from './hooks';

interface ImagesLoop {
    timeout: number;
    generateQueue: () => string[];
    imgClassName: string;
    activeImgClassName: string;
    getKey?: (el: string, i: number) => string;
}

const ImagesLoop: VFC<ImagesLoop> = ({ timeout, generateQueue, imgClassName, activeImgClassName, getKey }) => {
    const { queue, visibleIndex } = useImagesCarousel({ timeout, generateQueue });

    return (
        <>
            {queue.map((imgSrc, i) => (
                <img
                    loading={i === 0 ? 'eager' : 'lazy'}
                    key={getKey ? getKey(imgSrc, i) : imgSrc}
                    src={imgSrc}
                    className={cn(imgClassName, { [activeImgClassName]: visibleIndex === i })}
                    alt=""
                />
            ))}
        </>
    );
};

export default ImagesLoop;
