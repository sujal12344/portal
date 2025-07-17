import VPerchImageGenerator from '../vPerchImageGenerator';
import wrapper from './wrapper';

const getVPerch = (): string => {
    const vPerchProperties = new VPerchImageGenerator({ perchColor: 'P' });

    return wrapper({
        styles: vPerchProperties.styles,
        contents: `${vPerchProperties.back}\n${vPerchProperties.front}`,
    });
};

export default getVPerch;
