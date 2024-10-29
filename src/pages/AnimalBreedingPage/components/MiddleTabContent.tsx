import { useContext } from 'react';
import { useLocation } from 'react-router';

import UniqueGenesTable from '$/pages/CalculatorPage/components/UniqueGenesTable';

import st from '../AnimalBreedingPage.module.scss';
import { breedingContext } from '../context';
import AnimalBreedingCard from './AnimalBreedingCard';
import BornDucklingModal from './BornDucklingModal';
import BreedingButton from './BreedingButton';
import Probability from './Probability';
import SelectAnimalModal from './SelectAnimalModal';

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
