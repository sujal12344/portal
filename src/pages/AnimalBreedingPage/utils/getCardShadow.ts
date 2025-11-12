import st from '../AnimalBreedingPage.module.scss';
import { WithTranslation } from 'react-i18next';
import { capitalize, singularize } from '$shared/utils';

const turtleShadow = '/svg/turtles/turtle-shadow.svg';
const canineShadow = '/svg/canine-shadow.svg';
const felineShadow = '/svg/feline-shadow.svg';
const eagleShadow = '/svg/eagle-shadow.svg';

const getCardShadow = (path: string, shelf: number, t: WithTranslation['t']) => {
    const animalType = singularize(path);
    let buttonText = t(`components.select_animal_modal.card_button.${animalType === 'eagle' ? 'title_2' : 'title'}`, {
        animalType: capitalize(singularize(path)),
    });
    let cardTemplateImage = '#';
    let cardTemplateClassName = '';
    const questionMark = '/img/svgIcons/question-mark.svg';
    switch (path) {
        case 'ducks':
            cardTemplateImage = '/ducks/hatched.svg';
            break;
        case 'turtles':
            cardTemplateImage = turtleShadow;
            cardTemplateClassName = st.scaledCard;
            break;
        case 'canines':
            cardTemplateImage = canineShadow;
            break;
        case 'felines':
            cardTemplateImage = felineShadow;
            break;
        case 'eagles':
            cardTemplateImage = eagleShadow;
            break;
        case 'mutants':
            cardTemplateImage = shelf === 1 ? '/ducks/hatched.svg' : turtleShadow;
            buttonText = t('components.select_animal_modal.card_button.mutant_title');
            break;
        default:
            cardTemplateImage = questionMark;
            cardTemplateClassName = st.reducedCard;
    }

    return { buttonText, cardTemplateImage, cardTemplateClassName };
};

export default getCardShadow;
