import { createContext } from 'react';

type ImageCacheContextType = {
    resetImageCache(): void;
};

const ImageCacheContext = createContext<ImageCacheContextType>({ resetImageCache: () => void 0 });

export default ImageCacheContext;
