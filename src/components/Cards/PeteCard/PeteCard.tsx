import React, { FC, ReactNode, useMemo } from 'react';
import { generatePath } from 'react-router';
import { Trans, useTranslation } from 'react-i18next';

import { IPete } from '$shared/types/cache-api/pete';

import { ROUTES } from '$/constants';
import { TDuckCardFooter } from '$/types/duck';
import Title from '$/components/common/Title';
import Tag from '$/components/common/Tag';
import peteService from '$/services/api/pete';

import st from './pete.module.scss';
import { Card } from '../Card';

interface IProps {
    isAuth?: boolean;
    nft: IPete | null;
    footerButtonText?: ReactNode;
    withoutLink?: boolean;
    footer?: TDuckCardFooter;
    footerEl?: ReactNode;
    onClick?: () => void;
    num?: number;
}

const PeteCard: FC<IProps> = ({ isAuth, nft, withoutLink, footer, footerEl, footerButtonText, onClick, num }) => {
    const { assetId, description, onSale, name } = nft ?? {};
    const tags = useMemo(() => peteService.getPeteTags(nft), [nft]);
    const imgPete = peteService.getPeteImage();
    const { t } = useTranslation();
    const defaultFooter = useMemo(() => {
        if (onSale) {
            return { text: t('artefact.on_sale') };
        }

        return { text: footerButtonText ?? t('artefact.more') };
    }, [t, onSale, footerButtonText]);
    return (
        <Card
            isAuth={isAuth}
            className={st.artefact}
            to={withoutLink ? undefined : generatePath(ROUTES.PETE, { nftId: assetId || '' })}
            cover={
                <>
                    <img src={imgPete} alt={t('artefact.closed_loot_box')} />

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
        >
            <Title as="h3" size="h2" className={st.titleContainer}>
                <span className={st.title}>{name}</span>
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            {description && <p className={st.text}>{t(description)}</p>}
        </Card>
    );
};

export default PeteCard;
