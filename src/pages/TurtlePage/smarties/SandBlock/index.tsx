import cn from 'classnames';
import { FC, useContext } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';
import { SandContext, useSandPrice } from '$/hooks/items/UseSand';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import st from './SandBlock.module.scss';
import ShowSand from './ShowSand';

const SandBlock: FC = () => {
    const { t } = useTranslation();

    const { userHasSands, sandColor: backgroundColor, sandColorLetter } = useContext(SandContext);
    const { data: sandPrice } = useSandPrice();

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <ShowSand sandColorLetter={sandColorLetter} />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasSands })}>
                {userHasSands
                    ? t('turtlepage.farming_tab.beach.with_beach_title')
                    : t('turtlepage.farming_tab.beach.without_beach_title')}
            </Title>

            {!userHasSands && (
                <p>{t('turtlepage.farming_tab.beach.without_beach_text', { eggValue: Number(sandPrice) / 1e6 })}</p>
            )}
        </ContentBlock>
    );
};

export default SandBlock;
