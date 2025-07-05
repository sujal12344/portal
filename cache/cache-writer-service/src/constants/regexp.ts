const REGEXP = {
    DUCKLING: {
        LEVEL: /^duckling_.*?_level$/,
        GROWN: /^duckling_.*?_grown$/,
        GENERATION: /^duckling_.*?_gen/,
        FED_SPICE: /^duckling_.*?_feed_spice$/,
        FEED_NEEDED: /^duckling_.*?_feedNeeded$/,
        BLACKLISTED: /^duckling_.*?_blacklisted$/,
        START_PERCENTAGE: /^duckling_.*?_startPercentage$/,
        ISSUED_BY_FEED_CALL: /^duckling_.*?_issuedByFeedCall$/,
    },
    AVAILABLE_PERCHES: {
        R: /^address_.*?_perchesAvailable_R$/,
        G: /^address_.*?_perchesAvailable_G$/,
        B: /^address_.*?_perchesAvailable_B$/,
        Y: /^address_.*?_perchesAvailable_Y$/,
    },
    MANTLE: {
        LEVEL: /^artefactId_.*?_level$/,
        STATUS: /^address_.*_artefact_mantle_artefactId_.*?_status$/,
        OWNER: /^artefact_ mantle_artefactId_.*?_owner$/,
        NFT: /^artefactId_.*?_nft$/,
        NFT_STATUS: /^artefact_ mantle_artefactId_.*_status$/,
        EGG_INVESTED: /^artefact_mantle_artefactId_.*_invested/,
    },
    ITEM: {
        UNSTAKE_HEIGHT: /.*?_unstake_height$/,
        WORN: /(\w+)_(ART-[A-Z_-]+)($|_[\w-]+)/,
    },
    DIRECT_MARKET: {
        BASE_PRICE: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])$/,
        MAX_QUANTITY: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_max_sales$/,
        SALE: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_sale$/,
        PRICE_ASSET: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_priceAsset$/,
        GROW_PERCENTAGE: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_growing_percentage$/,
        SOLD: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_sold$/,
        LAST_PRICE: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_last_price$/,
        START_TS: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_startTs$/,
        END_TS: /^direct_cosmetic_([A-Z0-9-_]*[A-Z0-9])_endTs$/,
    },
    RENTAL: {
        RENTED_BY: /^duck_.*?_rentedBy$/,
        STARTED_AT: /^duck_.*?_start_ts$/,
        DEPOSIT: /^refund_.*?_.*?_amount$/,
    },
    ONBOARDING: {
        FIRST_QUEST: /^q1_.*_completed/,
        SECOND_QUEST: /^q2_.*_completed/,
        THIRD_QUEST: /^q3_.*_invoked/,
    },
};

export default REGEXP;
