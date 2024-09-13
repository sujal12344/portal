export const calculateFarmPowerDucks = (height, name) => {
    const multplier = ((height - 3750000) * 100) / (60 * 24 * 30 * 3);
    const uniqueGenes = name.slice(-1) == 'U' ? 8 : new Set(name.split('-')[1]).size;
    //WE DO IT *97/100 because of rounding and users otherwise cry with wrong rounding
    const output = (((Math.pow(1.5, uniqueGenes) * 100 * multplier) / 100) * 99) / 100;
    return output;
};

export const calculateFarmPowerMutants = (height, uniqueGenes) => {
    const multplier = ((height - 3750000) * 100) / (60 * 24 * 30 * 3);
    //WE DO IT *97/100 because of rounding and users otherwise cry with wrong rounding
    const output = (((Math.pow(1.5, uniqueGenes) * 100 * multplier) / 100) * 99) / 100;
    return output;
};

export const uniqueGenesFromMutants = (turtleGene, duckGene) => {
    let combinedArray: string[] = [...new Set([...turtleGene, ...duckGene])];
    return combinedArray.length;
};
