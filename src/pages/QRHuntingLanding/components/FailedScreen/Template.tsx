import cn from 'classnames';

import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { ROUTES } from '$/constants';

import commonSt from '../../LandingQrHunt.module.scss';
import st from './FailedScreen.module.scss';

interface Props {
    title: string;
    text: string;
    imgSrc: string;
    withLink?: boolean;
}

const FailedScreenTemplate = ({ title, text, imgSrc, withLink }: Props): JSX.Element => (
    <section className={cn(commonSt.section, st.section)}>
        <Title className={cn(commonSt.title, st.title)}>{title}</Title>

        <Text as="p" className={st.text}>
            {text}
        </Text>

        {withLink && (
            <Button color="yellow" href={ROUTES.HOME} className={st.button}>
                Join Waves Ducks
            </Button>
        )}

        <img className={st.img} src={imgSrc} alt="" />
    </section>
);

export default FailedScreenTemplate;
