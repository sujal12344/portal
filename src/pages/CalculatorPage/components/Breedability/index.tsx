import ChanceGetAnimal from '$/components/ChanceGetDuck';
import useChanceToGetAnimal from '$/hooks/animals/useChanceToGetAnimal';
import useChanceToGetMutant from '$/hooks/mutant/useChanceToGetMutant';

import styles from './styles.module.scss';

const Breedability = ({ genotypes }: { genotypes: string[] }): JSX.Element => {
    const { data: possibleAnimals = [] } = useChanceToGetAnimal(genotypes[0], genotypes[1]);
    const { data: possibleMutants = [] } = useChanceToGetMutant(genotypes[0], genotypes[1]);
    if (genotypes[0].includes('MTNT') && genotypes[1].includes('MTNT')) {
        return (
            <div className={styles.breedabilityContaianer}>
                <ChanceGetAnimal data={possibleMutants} />
            </div>
        );
    }

    return (
        <div className={styles.breedabilityContaianer}>
            <ChanceGetAnimal data={possibleAnimals} />
        </div>
    );
};

export default Breedability;
