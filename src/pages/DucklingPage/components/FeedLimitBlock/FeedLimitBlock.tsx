import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import LinearBlock from '$/components/LinearBlock';
import Button from '$/components/common/Button';
import ROUTES from '$/constants/routes';
import { maxToFeedWithSignatureQueryKey } from '$/hooks/baby-ducks/useMaxToFeedWithSignature';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showErrorMessage, showSuccessMessage } from '$/services/utils';

import classes from './FeedLimitBlock.module.scss';
import useArtefactUserV2 from '$/hooks/items/useArtefactUserV2';
import { IArtefactV2 } from '$shared/types/items';

interface Props {
    maxToFeed: number;
    growth: number;
    feedNeeded: number;
}

const FeedLimitBlock = ({ maxToFeed, growth, feedNeeded }: Props): JSX.Element => {
    const { t } = useTranslation();
    const { authType, userAddress } = useAuth();
    const { data } = useArtefactUserV2(userAddress);
    const [selectFeedLimit, setSelectedFeedLimit] = useState<string | undefined>();
    const invalidateQueryCache = useInvalidateQueryCache(maxToFeedWithSignatureQueryKey(userAddress));
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [userAllFeedLimits, setUserAllFeedLimits] = useState<IArtefactV2[] | undefined>(undefined);

    useEffect(() => {
        const isFeed = /^ART-FEED\d+$/;
        setUserAllFeedLimits(data?.filter((item) => isFeed.test(item.name)));
    }, [data]);

    const result = userAllFeedLimits?.reduce(
        (acc, item) => {
            acc.typeCountMap[item.name] = (acc.typeCountMap[item.name] || 0) + 1;

            if (!acc.uniqueItemsMap.has(item.name)) {
                acc.uniqueItemsMap.set(item.name, item);
            }

            return acc;
        },
        {
            typeCountMap: {} as { [key: string]: number },
            uniqueItemsMap: new Map<string, IArtefactV2>(),
        },
    );

    const userFeedLimits = result
        ? Array.from(result.uniqueItemsMap.values()).sort(
              (a, b) => Number(a.name.split('ART-FEED')[1]) - Number(b.name.split('ART-FEED')[1]),
          )
        : [];

    const amountOfEachFeed = result
        ? Object.keys(result.typeCountMap)
              .map((key) => ({
                  name: key,
                  count: result.typeCountMap[key],
              }))
              .sort((a, b) => Number(a.name.split('ART-FEED')[1]) - Number(b.name.split('ART-FEED')[1]))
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

            const usedFeed = userFeedLimits?.find((item) => item.assetId === selectFeedLimit);
            if (!usedFeed) return;

            const updatedUserFeedLimits = userAllFeedLimits?.filter((item) => item.assetId !== selectFeedLimit);
            setUserAllFeedLimits(updatedUserFeedLimits);

            const nextFeed = updatedUserFeedLimits?.find((item) => item.name === usedFeed.name);
            setSelectedFeedLimit(nextFeed?.assetId ?? undefined);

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
