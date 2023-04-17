import type { Asset, ExchangeSubscriber, Pair, PriceChangeHandler } from './types';
import PriceDetector from './PriceDetector';

abstract class CommonExchangersService {
    protected abstract ExchangeSubscriberConstructor: { new (): ExchangeSubscriber };

    protected detectors: Partial<Record<Pair, PriceDetector>> = {};

    protected getPriceDetector(ofAsset: Asset, inAsset: Asset): PriceDetector {
        const pair = `${ofAsset}/${inAsset}` as const;
        const { [pair]: detector } = this.detectors;

        if (!detector) {
            const exchangeSubscriber = new this.ExchangeSubscriberConstructor();

            const detector = new PriceDetector(exchangeSubscriber, { ofAsset, inAsset });
            this.detectors[pair] = detector;

            return detector;
        }

        return detector;
    }

    isKnownAsset = (asset: string): asset is Asset =>
        asset === 'EGG' || asset === 'WAVES' || asset === 'USDT' || asset === 'XTN' || asset === 'SPICE';

    getPrice = async (ofAsset: Asset, inAsset: Asset = 'USDT'): Promise<integer> => {
        const priceDetector = this.getPriceDetector(ofAsset, inAsset);

        return priceDetector.getPrice();
    };

    onPriceChange = (options: { ofAsset: Asset; inAsset?: Asset }, onPriceChange: PriceChangeHandler): (() => void) => {
        const { ofAsset, inAsset = 'USDT' } = options;
        const priceDetector = this.getPriceDetector(ofAsset, inAsset);

        return priceDetector.onPriceChange(onPriceChange);
    };
}

export default CommonExchangersService;
