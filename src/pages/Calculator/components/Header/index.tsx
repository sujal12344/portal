import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

import { breedingContext } from '../../context';
import AnimalsType from '../../types';
import styles from './styles.module.scss';

const Header = () => {
    const { animal, setAnimal, setIsRotated, isRotated } = useContext(breedingContext);
    const { t } = useTranslation();

    const description =
        animal === AnimalsType.DUCKS
            ? t('breeding_calculator.duck_description')
            : t('breeding_calculator.turtle_description');

    const handleChangeCalculator = (animal: AnimalsType) => {
        setIsRotated(animal);
        setTimeout(() => setAnimal(animal), 700);
    };

    return (
        <section className={styles.headerContainer}>
            <p>{description}</p>
            <div className={styles.buttonsContainer}>
                <button
                    type="button"
                    className={`${isRotated === AnimalsType.DUCKS ? styles.activeButton : ''}`}
                    onClick={() => handleChangeCalculator(AnimalsType.DUCKS)}
                >
                    {t('breeding_calculator.ducks')}
                </button>
                <button
                    type="button"
                    className={`${isRotated === AnimalsType.TURTLES ? styles.activeButton : ''}`}
                    onClick={() => handleChangeCalculator(AnimalsType.TURTLES)}
                >
                    {t('breeding_calculator.turtles')}
                </button>
            </div>
        </section>
    );
};
export default Header;
