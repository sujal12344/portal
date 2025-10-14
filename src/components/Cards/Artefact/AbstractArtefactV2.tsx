import { FC, ReactNode, useMemo } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { generatePath } from 'react-router';

import Tag from '$/components/common/Tag';
import Title from '$/components/common/Title';
import { ROUTES } from '$/constants';
import artefactService from '$/services/api/artefact';
import { TDuckCardFooter } from '$/types/duck';

import { Card } from '../Card';
import { getButtonDisabled } from '../DuckV2/config';
import st from './Artefact.module.scss';
import { IArtefactV2 } from '$shared/types/items';
import { WithUsdAuctionData } from '$/pages/MarketplaceRental/types';
import { ICachedMarketplaceItemV2 } from '$shared/types/marketplaces';
import useFetchAccountBoosters from '$/hooks/users/useFetchAccountBoosters';
import useAuth from '$/hooks/useAuth';

interface IProps {
    isAuth?: boolean;
    artefact: IArtefactV2 | (ICachedMarketplaceItemV2 & WithUsdAuctionData) | null;
    footerButtonText?: ReactNode;
    withoutLink?: boolean;
    footer?: TDuckCardFooter;
    footerEl?: ReactNode;
    onClick?: () => void;
    disabled?: boolean;
    num?: number;
    isPageWithNoParams?: boolean;
}

const AbstractArtefact: FC<IProps> = ({
    isAuth,
    artefact,
    withoutLink,
    footer,
    footerEl,
    footerButtonText,
    disabled,
    onClick,
    num,
    isPageWithNoParams,
}) => {
    const { assetId, name, boostValue } = artefact ?? {};
    const { t } = useTranslation(['ArtefactsTypes', 'translations'], { nsMode: 'fallback' });
    const tags = useMemo(() => artefactService.getArtefactTags(artefact), [artefact]);
    const { userAddress } = useAuth();
    const { data: accountBoosters } = useFetchAccountBoosters(userAddress || '');

    let imgName: string | undefined = name;

    const defaultFooter = useMemo(() => {
        if (disabled) {
            return { disabled: getButtonDisabled({ disabled }) };
        }

        return { text: footerButtonText ?? t('artefact.more') };
    }, [disabled, footerButtonText, t]);

    if (assetId == null || imgName == null) {
        return null;
    }

    if (imgName === 'ART-BONE') {
        // eslint-disable-next-line prefer-const
        let imgIndex = Math.abs(
            assetId
                .split('')
                .map((item) => item.charCodeAt(0) - 97)
                .reduce((acc, actual) => acc + actual, 0) % 8,
        );

        imgName = imgIndex === 0 ? imgName : imgName + imgIndex;
    }

    const itemTitleKey = `${name?.replaceAll('-', '_')?.toLowerCase()}.title`;
    const itemTitle = t(itemTitleKey);
    let itemDescription = (
        <Trans
            i18nKey={`${name?.replaceAll('-', '_')?.toLowerCase()}.description`}
            values={artefact?.level ? { level: artefact.level } : {}}
            ns="ArtefactsTypes"
        />
    );

    if (itemTitle === itemTitleKey) return null;
    if (artefact?.name.includes('ART-FEED') && accountBoosters?.some((boost) => boost === 'ART-XSOCK')) {
        const feedNumber = Number(artefact.name.match(/\d+/)?.[0]);
        if (feedNumber) {
            const boosterBonus = feedNumber / 5; //20%
            itemDescription = (
                <Trans
                    i18nKey="artefacts.art_feed_with_boost_description"
                    values={{ value: `${feedNumber} (+${boosterBonus})` }}
                    components={{ span: <span className={st.boosterValueText} /> }}
                />
            );
        }
    }

    return (
        <Card
            isAuth={isAuth}
            className={st.artefact}
            to={withoutLink ? undefined : generatePath(ROUTES.ITEM, { nftId: assetId })}
            cover={
                <>
                    <img src={artefactService.getItemImage(imgName)} alt={t('artefact.closed_loot_box')} />
                    <div className={st.tagsWrapper}>
                        {tags.map((tag) => (
                            <Tag key={tag} theme="yellow" size="small">
                                <Trans i18nKey={`artefact.${tag}`} />
                            </Tag>
                        ))}
                    </div>
                </>
            }
            footer={footer || defaultFooter}
            footerEl={footerEl}
            onClick={onClick}
            isPageWithNoParams={isPageWithNoParams}
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                <span className={st.title}>{itemTitle}</span>
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            <p className={st.text}>{itemDescription}</p>
            {!!boostValue && (
                <p className={st.boosterValueText}>
                    <Trans
                        ns="translations"
                        i18nKey={'artefacts.artefact_boost_text'}
                        values={{ boostValue: `${boostValue / 10}%` }}
                    />
                </p>
            )}
        </Card>
    );
};

export default AbstractArtefact;
