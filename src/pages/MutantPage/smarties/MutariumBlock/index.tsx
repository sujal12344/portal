import cn from 'classnames';
import { FC, useContext } from 'react';
import { useTranslation } from 'react-i18next';

import Title from '$/components/common/Title';
import { MutariumContext } from '$/hooks/items/useMutariums';

import ContentBlock from '../../../DuckPage/components/ContentBlock';
import st from './MutariumBlock.module.scss';
import ShowMutarium from './ShowMutarium';

const SandBlock: FC = () => {
    const { t } = useTranslation();

    const { userHasMutariums, mutariumColor: backgroundColor, mutariumColorLetter } = useContext(MutariumContext);

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <ShowMutarium mutariumColorLetter={mutariumColorLetter} />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasMutariums })}>
                {userHasMutariums
                    ? t('turtle_page.farming_tab.beach.with_beach_title')
                    : t('turtle_page.farming_tab.beach.without_beach_title')}
            </Title>

            {!userHasMutariums && <p>{t('turtle_page.farming_tab.beach.without_beach_text')}</p>}
        </ContentBlock>
    );
};

export default SandBlock;
