import { VFC } from 'react';
import { useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';

interface Props {
    number: number;
    title: string;
    text: string;
    className?: string;
}

const StepDescription: VFC<Props> = ({ number, title, text, className }) => {
    const { t } = useTranslation('DuckHunt');

    return (
        <div className={className}>
            <HuntText thin as="p" size="h1">
                {number}
            </HuntText>

            <HuntText thin as="h2" size="h3">
                {t(title)}
            </HuntText>

            <Text size="medium">{t(text)}</Text>
        </div>
    );
};

export default StepDescription;
