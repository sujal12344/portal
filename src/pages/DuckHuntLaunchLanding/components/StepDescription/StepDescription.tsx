import cn from 'classnames';
import { VFC } from 'react';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';

import st from './StepDescription.module.css';

interface Props {
    number: number;
    title: string;
    text: string;
    className?: string;
}

const StepDescription: VFC<Props> = ({ number, title, text, className }) => {
    const { t } = useTranslation('DuckHunt');

    return (
        <div className={cn(st.container, className)}>
            <HuntText thin as="p" size="h1" className={st.number}>
                {number}
            </HuntText>

            <div className={st.content}>
                <HuntText as="h2" size="h4" className={st.title} color="white">
                    {t(title)}
                </HuntText>

                <Text size="medium" className={st.text}>
                    {t(text)}
                </Text>
            </div>
        </div>
    );
};

export default StepDescription;
