import { useContext } from 'react';

import ImageCacheContext from '../contexts/ImageCacheContext';

const useImageCacheReset = (): (() => void) => {
    const { resetImageCache } = useContext(ImageCacheContext);

    return resetImageCache;
};

export default useImageCacheReset;
