import { singularize } from '$shared/utils';

const generateHweraseCodeByPrizeUrl = (url: string, level?: number): string => {
    let code = url
        .replace(/.*\/(images|v1)\//, '')
        .replace(/\.svg.*/, '')
        .replace(/\//g, '_');

    if (code.includes('perch') || code.includes('beach') || code.includes('docking') || code.includes('battleground')) {
        const codeArr = code.split('_');
        code = `${singularize(codeArr[0])}_${codeArr[1]}`;
    }

    if (code.includes('mutarium')) {
        const codeArr = code.split('_');
        code = `ART-${singularize(codeArr[0])}-${codeArr[1]}`.toUpperCase();
    }

    if (code.includes('duckling') && level) {
        code = `duckling_${level}`;
    }

    if (code.includes('genesisturtle')) {
        code = 'trtl_incubator';
    } else if (code.includes('genesis')) {
        code = 'incubator';
    }

    return code;
};

export default generateHweraseCodeByPrizeUrl;
