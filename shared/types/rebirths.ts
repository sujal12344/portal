export type RebirthProps = {
    initTx: txId;
    assetId?: assetId;
    assetRarity?: integer;
    finishBlock?: integer;
    result?: '' | assetId;
    status?: 'open' | 'finish';
    win?: 'gone' | `perch_${'R' | 'G' | 'B' | 'Y'}` | 'phoenix' | 'incubator' | 'duckling';
};
