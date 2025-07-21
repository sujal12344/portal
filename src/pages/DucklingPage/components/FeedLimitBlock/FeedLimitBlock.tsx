import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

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
    onFeedUsed?: () => Promise<number>;
}

const FeedLimitBlock = ({ maxToFeed, growth, feedNeeded, onFeedUsed }: Props): JSX.Element => {
    const { t } = useTranslation('DucklingPage');
    const { authType, userAddress } = useAuth();
    const { data } = useArtefactUserV2(userAddress);
    const [selectFeedLimit, setSelectedFeedLimit] = useState<string | undefined>();
    const [inputValue, setInputValue] = useState<string>('1');
    const invalidateQueryCache = useInvalidateQueryCache(maxToFeedWithSignatureQueryKey(userAddress));
    const { data: extraFee } = useOracleStaticValue('extraFee');
    const [userAllFeedLimits, setUserAllFeedLimits] = useState<IArtefactV2[] | undefined>(undefined);
    const [amountOfEachFeed, setAmountOfEachFeed] = useState<{ name: string; count: number }[]>([]);
    const [maxToFeedState, setMaxToFeedState] = useState<number>(0);
    const [hasManuallyUpdated, setHasManuallyUpdated] = useState<boolean>(false);

    useEffect(() => {
        if (!hasManuallyUpdated && maxToFeed > 0) {
            setMaxToFeedState(maxToFeed);
        }
    }, [maxToFeed, hasManuallyUpdated]);

    const queryClient = useQueryClient();

    useEffect(() => {
        if (!data) return;
        const isFeed = /^ART-FEED\d+$/;
        const allFeeds = data.filter((item) => isFeed.test(item.name));
        const freeFeedLimits = allFeeds.filter(
            (item) =>
                (item.name === 'ART-FEED5' ||
                    item.name === 'ART-FEED10' ||
                    item.name === 'ART-FEED15' ||
                    item.name === 'ART-FEED20' ||
                    item.name === 'ART-FEED25' ||
                    item.name === 'ART-FEED50' ||
                    item.name === 'ART-FEED100' ||
                    item.name === 'ART-FEED500') &&
                !item.lockedIn,
        );

        setUserAllFeedLimits(freeFeedLimits);

        const typeCountMap: Record<string, number> = {};
        for (const item of freeFeedLimits) {
            typeCountMap[item.name] = (typeCountMap[item.name] || 0) + 1;
        }

        const counts = Object.entries(typeCountMap)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => Number(a.name.split('ART-FEED')[1]) - Number(b.name.split('ART-FEED')[1]));

        setAmountOfEachFeed(counts);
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

    const FEED_VALUES: Record<string, number> = {
        'ART-FEED10': 10,
        'ART-FEED15': 15,
        'ART-FEED20': 20,
        'ART-FEED25': 25,
        'ART-FEED50': 50,
        'ART-FEED100': 100,
        'ART-FEED500': 500,
    };

    const useFeed = useEffectiveCallback(async () => {
        try {
            const amount = parseInt(inputValue, 10);

            if (isNaN(amount) || amount < 1 || amount > 7) {
                showErrorMessage(t, 'Please select a valid amount');
                return;
            }

            const selectedFeedLimitName = userFeedLimits?.find((item) => item.assetId === selectFeedLimit)?.name;

            if (!selectedFeedLimitName) return;

            const selectedFeedLimits = userAllFeedLimits
                ?.filter((item) => item.name === selectedFeedLimitName)
                .slice(0, amount)
                .map((item) => item.assetId);

            if (!selectedFeedLimits || selectedFeedLimits.length < amount) {
                showErrorMessage(t, 'Not enough feed limits available.');
                return;
            }

            await authService.massUseFeed(authType, selectedFeedLimits, extraFee as number);

            const feedValue = FEED_VALUES[selectedFeedLimitName] ?? 0;
            if (feedValue > 0) {
                setMaxToFeedState((prev) => prev + feedValue * amount);
                setHasManuallyUpdated(true);
            }

            await Promise.all([
                invalidateQueryCache(),
                queryClient.invalidateQueries({ queryKey: maxToFeedWithSignatureQueryKey(userAddress) }),
            ]);

            await onFeedUsed?.();

            const updatedUserFeedLimits = userAllFeedLimits?.filter(
                (item) => !selectedFeedLimits.includes(item.assetId),
            );
            setUserAllFeedLimits(updatedUserFeedLimits);

            setAmountOfEachFeed((prev) =>
                prev.map((feed) => {
                    if (feed.name === selectedFeedLimitName) {
                        return { ...feed, count: Math.max(feed.count - amount, 0) };
                    }
                    return feed;
                }),
            );

            setSelectedFeedLimit(undefined);
            setInputValue('1');

            showSuccessMessage(t, 'Used successfully!');
        } catch (e) {
            transactionService.handleException(e, ({ message }) => showErrorMessage(t, message, e));
        }
    });

    return (
        <LinearBlock
            hidden={growth >= feedNeeded}
            title={t('blocks.feed_limit.title')}
            classNames={classes.withQuickMenu}
        >
            <div className={classes.defaultBlock}>
                <span>{maxToFeedState}</span>
                <span className="yellow-color">
                    <Link to="/hunt" className={classes.increaseLink}>
                        {t('blocks.feed_limit.duck_hunt')}
                    </Link>
                </span>
                <span className={classes.store_link}>
                    <Link to={ROUTES.MARKETPLACE_OFFERS_STORE}>{t('blocks.feed_limit.store')}</Link>
                </span>
            </div>

            <div className={classes.quickFeedLimitContainer}>
                {userFeedLimits && userFeedLimits.length > 0 && (
                    <>
                        <select
                            className={classes.selectFeedLimit}
                            onChange={({ target }) => {
                                setSelectedFeedLimit(target.value);
                                setInputValue('1');
                            }}
                        >
                            <option value="">{t('blocks.feed_limit.select_feed')}</option>
                            {userFeedLimits.map((feedLimit, ind) => (
                                <option key={feedLimit.assetId} value={feedLimit.assetId}>
                                    <Trans i18nKey="common.available" /> {amountOfEachFeed[ind].count} -{' '}
                                    <Trans
                                        ns="ArtefactsTypes"
                                        i18nKey={`${feedLimit.name.toLowerCase().replace('-', '_')}.title`}
                                    />
                                </option>
                            ))}
                        </select>

                        {selectFeedLimit && (
                            <select
                                value={inputValue}
                                onChange={(e) => {
                                    const parsed = parseInt(e.target.value, 10);
                                    if (!isNaN(parsed)) {
                                        setInputValue(String(parsed));
                                    }
                                }}
                                className={classes.inputFeedLimit}
                            >
                                {[...Array(7)].map((_, index) => (
                                    <option key={`option-${index + 1}`} value={index + 1}>
                                        {index + 1}
                                    </option>
                                ))}
                            </select>
                        )}

                        <Button size="small" onClick={useFeed}>
                            {t('blocks.feed_limit.use_feed')}
                        </Button>
                    </>
                )}
            </div>
        </LinearBlock>
    );
};

export default FeedLimitBlock;
