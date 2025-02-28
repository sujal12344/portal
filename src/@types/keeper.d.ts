/* eslint-disable no-var */
type CustomBinaryData = { type: 'binary'; key: string; value: string };
type CustomStringData = { type: 'string'; key: string; value: string };
type CustomIntegerData = { type: 'integer'; key: string; value: number };
type CustomBooleanData = { type: 'boolean'; key: string; value: boolean };

type CustomData = CustomBinaryData | CustomStringData | CustomIntegerData | CustomBooleanData;

declare var WavesKeeper: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    signAndPublishTransaction: any;
    signCustomData(customData: {
        version: 1;
        binary: string;
    }): Promise<{ version: 1; binary: string; signature: string; publicKey: string }>;
    signCustomData(customData: { version: 2; data: readonly CustomData[] }): Promise<{
        version: 2;
        data: CustomData[];
        signature: string;
        publicKey: string;
    }>;
};

declare global {
    interface Window {
        WavesKeeper: typeof WavesKeeper;
    }
}
