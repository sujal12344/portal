import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import { breedingContext } from '../../context';
import styles from './styles.module.scss';
import cn from 'classnames';

const Header = (): JSX.Element => {
    const { animal, setAnimal, setIsRotated, isRotated } = useContext(breedingContext);
    const { t } = useTranslation(['AnimalBreedingPage', 'translations'], { nsMode: 'fallback' });

    const buttonsTitle = (() => Object.values(AnimalType).map((type) => t(`${type.toLowerCase()}s`)))();

    const handleChangeCalculator = (animal: AnimalType) => {
        setIsRotated(animal);
        setTimeout(() => setAnimal(animal), 700);
    };
    return (
        <section className={styles.headerContainer}>
            <p>{t(`breeding_calculator.${singularize(animal.toLowerCase())}_description`)}</p>
            <div className={styles.buttonsContainer}>
                {Object.values(AnimalType).map((AnimalType, ind) => (
                    <button
                        key={AnimalType}
                        type="button"
                        className={cn(
                            isRotated === AnimalType ? `${styles.activeButton} xmas-bg-light` : 'xmas-bg-dark',
                        )}
                        onClick={() => handleChangeCalculator(AnimalType as AnimalType)}
                    >
                        {buttonsTitle[ind]}
                    </button>
                ))}
            </div>
        </section>
    );
};
export default Header;
