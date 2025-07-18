const importBullPart = (part: string) => ({
    A: require(`../../assets/bulls/parts/${part}/A.svg`).default,
    B: require(`../../assets/bulls/parts/${part}/B.svg`).default,
    C: require(`../../assets/bulls/parts/${part}/C.svg`).default,
    D: require(`../../assets/bulls/parts/${part}/D.svg`).default,
});

export const BULL_PARAMETER = {
    onHead: importBullPart('on-head'),
    eyebrows: importBullPart('eyebrows'),
    eyes: importBullPart('eyes'),
    beak: importBullPart('beak'),
    body: importBullPart('body'),
    head: importBullPart('head'),
    accessories: importBullPart('accessories'),
    rightWing: importBullPart('right-wing'),
    leftWing: importBullPart('left-wing'),
    tail: importBullPart('tail'),
};

export const COMMON_BULL_STYLE = {
    A: require('../../assets/styles/BULL-A.css').default,
    B: require('../../assets/styles/BULL-B.css').default,
    C: require('../../assets/styles/BULL-C.css').default,
    D: require('../../assets/styles/BULL-D.css').default,
};
