import { FC, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { ANIMAL_GENERATION_NAMES } from '$shared/constants';

import type { TagTheme } from '$/types/ui/tags';
import Title from '$/components/common/Title';
import CardTags from '$/components/Cards/CardTags';
import Tag from '$/components/common/Tag';
import { omitZeros } from '$/utils/formatNumber';
import { Card } from '$/components/Cards/Card';
import Button from '$/components/common/Button';

import st from './DucklingSelectItem.module.scss';

interface IProps {
    isPageWithNoParams?: boolean;
    onClick?: () => void;
    isSelected: boolean;
    duckling: {
        assetId: string;
        growth: number;
        feedNeeded: number;
        name: string;
        generation: string;
        givenName: string;
        owner: string;
        issuer: string;
        picture: string;
        blacklisted: boolean;
        startPercentage?: integer;
    };
    summedSelectedBabyDucksValue: number;
    ducklingsPercent: number;
}

const DucklingCard: FC<IProps> = (props) => {
    const {
        isPageWithNoParams,
        onClick,
        isSelected,
        duckling: { startPercentage = 10, feedNeeded, generation, name, givenName, picture, blacklisted },
        summedSelectedBabyDucksValue,
        ducklingsPercent,
    } = props;

    const { t } = useTranslation(['ItemCraftingPage', 'translations'], { nsMode: 'fallback' }); 

    const tags = useMemo(() => {
        const res: Array<{ color: TagTheme; title: string }> = [];
        const { name } = ANIMAL_GENERATION_NAMES[generation ?? 'G'];

        res.push({ color: 'yellow', title: name });

        if (blacklisted) {
            res.push({ color: 'black', title: 'Blacklisted' });
        }

        return res;
    }, [generation, blacklisted]);

    const fedEnough = startPercentage >= feedNeeded;
    const minStartPercentage = Math.max(startPercentage, 10);
    const width = `${Math.min((minStartPercentage / feedNeeded) * 100, 100)}%`;

    const secondSection = (
        <>
            <div className={st.row}>
                <div className={st.col}>
                    <p className={st.smallText}>{t('baby_duck.start_percentage')}</p>
                    <p className={st.value}>
                        {omitZeros(minStartPercentage, 2)} / {omitZeros(feedNeeded, 2)}
                    </p>
                </div>

                <div className={st.col}>
                    {fedEnough && <p className={st.smallText}>{t('baby_duck.turn_into_duck')}</p>}
                </div>
            </div>

            <span className={st.line} style={{ width }} />
        </>
    );

    return (
        <Card
            className={st.duckling}
            cover={
                <>
                    <img src={picture} alt={name} />
                    <CardTags>
                        {tags.map(({ color, title }) => (
                            <Tag key={title} title={title} theme={color} size="small" />
                        ))}
                    </CardTags>
                </>
            }
            secondSection={secondSection}
            secondSectionClassName={st.secondSection}
            onClick={() => {}}
            isMutant={false}
            footerEl={
                <Button
                    disabled={summedSelectedBabyDucksValue >= ducklingsPercent}
                    className={isSelected ? st.btnSelected : st.btn}
                    onClick={onClick}
                >
                    Select
                </Button>
            }
            isPageWithNoParams={isPageWithNoParams}
        >
            <Title as="h3" size="h2">
                {givenName}
            </Title>
        </Card>
    );
};

export default DucklingCard;
