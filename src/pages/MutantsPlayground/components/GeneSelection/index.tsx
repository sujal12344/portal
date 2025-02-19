import { FC } from 'react';
import { genesisDucks, genesisCanines, genesisFelines, genesisTurtles } from '$shared/constants';
import { toLower } from 'ramda';
import { GENE_LENGTH } from '../../utils/getRandomGenes';
import Button from '$/components/common/Button';
import st from './GeneSelection.module.css';

const animalParameters = {
    duck: Object.keys(genesisDucks),
    turtle: Object.keys(genesisTurtles),
    feline: Object.keys(genesisFelines),
    canine: Object.keys(genesisCanines),
};

const animalGene = {
    DUCK: 'D',
    TURTLE: 'T',
    FELINE: 'F',
    CANINE: 'C',
};

const GeneSelection: FC<{
    animalType: string;
    currentSelection: string;
    setCurrentSelection: (selection: string) => void;
}> = ({ animalType, currentSelection, setCurrentSelection }) => {
    const parameters = animalParameters[toLower(animalType)];
    const buttons = animalParameters.duck;
    const isDisabled = currentSelection.length >= GENE_LENGTH;

    const changeSelection = (selection: string) => {
        setCurrentSelection(currentSelection + selection);
    };
    return (
        <div className={st.geneSelection}>
            {buttons.map((item) => {
                return (
                    <Button
                        className={st.geneButton}
                        key={item}
                        color={parameters.includes(item) ? 'darkGray' : 'secondary'}
                        disabled={!parameters.includes(item) || isDisabled}
                        onClick={() => {
                            changeSelection(`${animalGene[animalType]}${item}`);
                        }}
                    >
                        {item}
                    </Button>
                );
            })}
        </div>
    );
};

export default GeneSelection;
