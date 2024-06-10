import React, { FC, ReactNode, useMemo } from 'react';
import { generatePath } from 'react-router';
import { Trans, useTranslation } from 'react-i18next';

import type { IArtefact } from '$shared/types';

import artefactService from '$/services/api/artefact';
import { ROUTES } from '$/constants';
import { TDuckCardFooter } from '$/types/duck';
import Title from '$/components/common/Title';
import Tag from '$/components/common/Tag';

import { Card } from '../Card';
import st from './Artefact.module.scss';
import { getButtonDisabled } from '../Duck/config';

interface IProps {
    isAuth?: boolean;
    artefact: IArtefact | null;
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
    const { assetId, description, onSale, title, type } = artefact ?? {};
    const { t } = useTranslation();
    const tags = useMemo(() => artefactService.getArtefactTags(artefact), [artefact]);

    const defaultFooter = useMemo(() => {
        if (onSale) {
            return { text: t('artefact.on_sale') };
        }
        if (disabled) {
            return { disabled: getButtonDisabled({ disabled }) };
        }

        return { text: footerButtonText ?? t('artefact.more') };
    }, [onSale, disabled, footerButtonText, t]);

    if (assetId == null || type == null || title == null) {
        return null;
    }

    return (
        <Card
            isAuth={isAuth}
            className={st.artefact}
            to={withoutLink ? undefined : generatePath(ROUTES.ITEM, { nftId: assetId })}
            cover={
                <>
                    <img src={artefactService.getItemImage(type)} alt={t('artefact.closed_loot_box')} />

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
                <span className={st.title}>{t(title)}</span>
                {num !== undefined && num > 1 && <p className={st.number}>{num}x</p>}
            </Title>

            {description && <p className={st.text}>{t(description)}</p>}
        </Card>
    );
};

export default AbstractArtefact;
