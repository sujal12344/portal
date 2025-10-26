import { VFC } from 'react';
import { useTranslation } from 'react-i18next';

import Icon from '$/components/common/Icon';
import Text from '$/components/common/Text';
import HuntText from '$/components/duck-hunt/HuntText';

import st from './Description.module.scss';

const arrowLeftIcon = '/img/assets/sprite/full-arrow-left.svg';

const Description: VFC = () => {
    const { t } = useTranslation('DuckHunt');
    return (
        <div className={st.container}>
            <HuntText as="p" size="h5" className={st.text}>
                <Text color="green">{t('description.text.g')}</Text>
                <Text color="magenta">{t('description.text.p')}</Text>
                <Text color="blue">{t('description.text.b')}</Text>
                <Text color="yellow">{t('description.text.y')}</Text>
            </HuntText>

            <p className={st.start}>
                {t('description.link')}
                <br />
                <Icon size="xs" className={st.arrow} item={arrowLeftIcon} />
            </p>
        </div>
    );
};

export default Description;
