import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { IArtefact } from '$shared/types';

import LinearBlock from '$/components/LinearBlock';
import Button from '$/components/common/Button';
import ROUTES from '$/constants/routes';
import { maxToFeedWithSignatureQueryKey } from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import useArtefactUser from '$/hooks/items/useArtefactUser';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import classes from './FeedLimitBlock.module.scss';

interface Props {
    maxToFeed: number;
    growth: number;
    feedNeeded: number;
}

const FeedLimitBlock = ({ maxToFeed, growth, feedNeeded }: Props): JSX.Element => {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const { data } = useArtefactUser(userAddress);
    const [selectFeedLimit, setSelectedFeedLimit] = useState<string | undefined>();
    const invalidateQueryCache = useInvalidateQueryCache(maxToFeedWithSignatureQueryKey(userAddress));
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const isFeed = /^ART-FEED\d+$/;
    const userAllFeedLimits: IArtefact[] | undefined = data?.filter((item: IArtefact) => isFeed.test(item.type));

    const userFeedLimits = userAllFeedLimits
        ?.reduce<IArtefact[]>((acc, item) => {
            if (!acc.some((existingItem) => existingItem.type === item.type)) {
                acc.push(item);
            }
            return acc;
        }, [])
        .sort((a, b) => Number(a.type.split('ART-FEED')[1]) - Number(b.type.split('ART-FEED')[1]));

    const result = userAllFeedLimits?.reduce(
        (acc, item) => ({
            ...acc,
            [item.type]: (acc[item.type] || 0) + 1,
        }),
        {} as { [key: string]: number },
    );

    const amountOfEachFeed = result
        ? Object.keys(result).map((key) => ({
              type: key,
              count: result[key],
          }))
        : [];

    const useFeed = useEffectiveCallback(async () => {
        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.oneTimeUseFeed,
                authType,
                selectFeedLimit as string,
                extraFee,
            );
            await waitForTransaction();
            await invalidateQueryCache();
            showSuccessMessage(t, 'Used successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <LinearBlock
            hidden={growth >= feedNeeded}
            title={t('duckling_page.blocks.feed_limit.title')}
            classNames={classes.withQuickMenu}
        >
            <div className={classes.defaultBlock}>
                <span>{maxToFeed}</span>
                <span className="yellow-color">
                    <Link to="/hunt" className={classes.increaseLink}>
                        <Trans i18nKey="duckling_page.blocks.feed_limit.duck_hunt" />
                    </Link>
                </span>
                <span className={classes.store_link}>
                    <Link to={ROUTES.MARKETPLACE_OFFERS_STORE}>
                        <Trans i18nKey="duckling_page.blocks.feed_limit.store" />
                    </Link>
                </span>
            </div>

            <div className={classes.quickFeedLimitContainer}>
                {userFeedLimits && userFeedLimits.length > 0 && (
                    <>
                        <select
                            className={classes.selectFeedLimit}
                            onChange={({ target }) => setSelectedFeedLimit(target.value)}
                        >
                            <option value="">{t('duckling_page.blocks.feed_limit.select_feed')}</option>
                            {userFeedLimits.map((feedLimit, ind) => (
                                <option key={feedLimit.assetId} value={feedLimit.assetId}>
                                    {t('common.available')} {amountOfEachFeed[ind].count} -{' '}
                                    {t(`artefacts.types.${feedLimit.name.toLowerCase().replace('-', '_')}.title`)}
                                </option>
                            ))}
                        </select>
                        <Button size="small" onClick={useFeed} disabled={!selectFeedLimit}>
                            {t('duckling_page.blocks.feed_limit.use_feed')}
                        </Button>
                    </>
                )}
            </div>
        </LinearBlock>
    );
};

export default FeedLimitBlock;
