import cn from 'classnames';
import { FC, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { TURTLE_COLORS } from '$shared/constants';
import { isJackpot } from '$shared/domain/ducks';

import Title from '$/components/common/Title';
import { SandContext, useSand, useSandPrice } from '$/hooks/items/UseSand';
import { useTurtleDetailsV2 } from '$/hooks/turtle';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';

import SelectedButton from '../SelectButton/SelectButton';
import ShowSand from '../ShowSand';
import st from './listSands.module.scss';

const ListSands: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: turtleDetails } = useTurtleDetailsV2(nftId || '');
    const { t } = useTranslation();
    const {
        userHasSands,
        sandColor: backgroundColor,
        sandColorLetter,
        changeSandColorLetter,
    } = useContext(SandContext);
    const { data: sand } = useSand();
    const [availableSand, setAvailableSand] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');
    const { data: sandPrice } = useSandPrice();

    if (!turtleDetails?.name) throw Error('missing turtle');

    useEffect(() => {
        if (sand) {
            const listSand = Object.keys(sand).filter((key) => sand[key] > 0);
            setAvailableSand(listSand);
            if (listSand.length === 0 && isJackpot(turtleDetails)) {
                setAvailableSand(['S', 'R', 'D', 'G']);
            }
        }
    }, [turtleDetails, sand]);

    const handleButtonClick = (value: string) => {
        setSelectedValue(value);
        changeSandColorLetter(value);
    };
    const mappedPerchItems = () =>
        availableSand.map((index) => {
            const sandColor = `#${TURTLE_COLORS[index]}`;
            return (
                <div key={index}>
                    <SelectedButton value={index} selectedValue={selectedValue} handleButtonClick={handleButtonClick}>
                        <div className={cn(st.perchImageContainer)} style={{ backgroundColor: sandColor }}>
                            <ShowSand sandColorLetter={index} />
                        </div>
                    </SelectedButton>
                </div>
            );
        });
    if (isJackpot(turtleDetails)) {
        return (
            <ContentBlock className={st.perches}>
                <Title as="p" size="h2" className={cn(st.perchTitle)}>
                    {t('turtlepage.farming_tab.beach.with_perch_select')}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasSands })}>
                    {userHasSands
                        ? t('turtlepage.farming_tab.beach.with_beach_title')
                        : t('turtlepage.farming_tab.beach.without_beach_title')}
                </Title>
                {!userHasSands && (
                    <p>{t('turtlepage.farming_tab.beach.without_beach_text', { eggValue: sandPrice })}</p>
                )}
            </ContentBlock>
        );
    }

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

            {!userHasSands && <p>{t('turtlepage.farming_tab.beach.without_beach_text', { eggValue: sandPrice })}</p>}
        </ContentBlock>
    );
};

export default ListSands;
