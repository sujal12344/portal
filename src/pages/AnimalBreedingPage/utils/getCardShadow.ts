import turtleShadow from '$/assets/svg/turtles/turtle-shadow.svg';
import canineShadow from '$/assets/svg/canine-shadow.svg';
import felineShadow from '$/assets/svg/feline-shadow.svg';
import eagleShadow from '$/assets/svg/eagle-shadow.svg';
import st from '../AnimalBreedingPage.module.scss';
import { WithTranslation } from 'react-i18next';
import { singularize } from '$shared/utils';

const getCardShadow = (path: string, shelf: number, t: WithTranslation['t']) => {
    const animalType = singularize(path);
    let buttonText = t(`components.select_animal_modal.card_button.${animalType === 'eagle' ? 'title_2' : 'title'}`, {
        animalType: singularize(path),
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
