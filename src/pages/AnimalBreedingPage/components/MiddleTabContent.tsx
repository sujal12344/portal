import { useLocation } from 'react-router';
import { useContext } from 'react';

import UniqueGenesTable from '$/pages/CalculatorPage/components/UniqueGenesTable';

import AnimalBreedingCard from './AnimalBreedingCard';
import st from '../AnimalBreedingPage.module.scss';
import SelectAnimalModal from './SelectAnimalModal';
import BreedingButton from './BreedingButton';
import BornDucklingModal from './BornDucklingModal';
import { breedingContext } from '../context';
import Probability from './Probability';

const MiddleTabContent = (): JSX.Element => {
    const fullPath = useLocation().pathname.split('/');
    const path = fullPath[fullPath.length - 1];
    const { selectedFirstAnimal, selectedSecondAnimal, setSelectedFirstAnimal, setSelectedSecondAnimal } =
        useContext(breedingContext);

    return (
        <>
            <div className={st.middleContainer}>
                <AnimalBreedingCard
                    path={path}
                    selectedAnimal={selectedFirstAnimal}
                    setSelectedAnimal={setSelectedFirstAnimal}
                    shelf={1}
                />
                <AnimalBreedingCard
                    path={path}
                    selectedAnimal={selectedSecondAnimal}
                    setSelectedAnimal={setSelectedSecondAnimal}
                    shelf={2}
                />
                {selectedFirstAnimal && selectedSecondAnimal && (
                    <>
                        <BreedingButton path={path} />
                        <div className={st.breedingInfoContainer}>
                            <Probability firstAnimal={selectedFirstAnimal} secondAnimal={selectedSecondAnimal} />
                            <UniqueGenesTable genotypes={[selectedFirstAnimal.name, selectedSecondAnimal.name]} />
                        </div>
                    </>
                )}
                <SelectAnimalModal path={path} />
            </div>
            <BornDucklingModal />
        </>
    );
};

export default MiddleTabContent;
