const calculateTurtleBasePower = (name: string) => {
    const genotype = name.startsWith('TRTL-') ? name.replace('TRTL-', '') : name;
    const genes = genotype.split('-')[0];
    const generation = genotype.split('-')[1][0];
    if (generation === 'J') {
        return 2700;
    }
    const differentGenes = new Set(genes.replace(/\d/g, '')).size;
    return Math.floor(Math.pow(1.5, differentGenes) * 100);
};

export default calculateTurtleBasePower;
