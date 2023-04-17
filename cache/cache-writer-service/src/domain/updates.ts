import type { InvokeMethod, DataEntryUpdate, ParsedTransaction, SubCall } from '../types';
import { CONNECTION_BY_TYPE } from '../constants';

type Prop = {
    regexp: RegExp;
    getKey: (entry: DataEntryUpdate | undefined) => string;
    getValue?: (entry: DataEntryUpdate | undefined) => string;
};

const DEFAULT_INVOKE = { dApp: '', subCalls: [], functionName: '', args: [], payments: [] };

export const checkScriptInvocation = (invokeScript: InvokeMethod = DEFAULT_INVOKE) => {
    return (...dApps: string[]) => {
        const hasDesiredDapps = ({ dApp }: { dApp: string }): boolean => dApps.includes(dApp);

        return {
            methods: (...functions: string[]): boolean => {
                const hasDesiredInvocations = ({
                    dApp,
                    functionName,
                }: {
                    dApp: string;
                    functionName: string;
                }): boolean => hasDesiredDapps({ dApp }) && functions.some((func) => func === functionName);

                return hasDesiredInvocations(invokeScript) || invokeScript.subCalls.some(hasDesiredInvocations);
            },
            valueOf: () => hasDesiredDapps(invokeScript) || invokeScript.subCalls.some(hasDesiredDapps),
        };
    };
};

export const getInvocation =
    (invokeScript: InvokeMethod = DEFAULT_INVOKE) =>
    (...dApps: string[]) => {
        const anyOfSearchedDapps = ({ dApp }: { dApp: string }): boolean => dApps.includes(dApp);
        const get = () => {
            if (anyOfSearchedDapps(invokeScript)) {
                return invokeScript;
            }
            const call = invokeScript.subCalls.find(anyOfSearchedDapps);
            if (call) {
                return call;
            }
            return null;
        };

        return {
            then: (fn: (call: SubCall) => Promise<void>): Promise<void> => {
                const call = get();
                if (call) {
                    return fn(call);
                }
            },
            get,
            methods: (...functions: string[]) => {
                const anyOfSearchedInvocations = ({
                    dApp,
                    functionName,
                }: {
                    dApp: string;
                    functionName: string;
                }): boolean => anyOfSearchedDapps({ dApp }) && functions.some((func) => func === functionName);
                const get = () => {
                    if (anyOfSearchedInvocations(invokeScript)) {
                        return invokeScript;
                    }
                    const call = invokeScript.subCalls.find(anyOfSearchedInvocations);
                    if (call) {
                        return call;
                    }
                    return null;
                };

                return {
                    get,
                    then: async (fn: (call: SubCall) => Promise<void>): Promise<void> => {
                        const call = get();
                        if (call) {
                            return fn(call);
                        }
                    },
                };
            },
        };
    };

export const getConnectionTypeByName = (name: string) => {
    return CONNECTION_BY_TYPE[name];
};

export const processUpdates = async <K extends string>(
    transaction: ParsedTransaction,
    addressesToSearchIn: addressId[],
    props: Record<K, Prop>,
    processor: (key: string, update: Record<K, any>) => Promise<any>,
) => {
    const updates = transaction.stateUpdates.dataEntries.reduce((res, entry) => {
        if (!addressesToSearchIn.includes(entry.address)) {
            return res;
        }
        const found = Object.entries(props).find(([, { regexp }]: [K, Prop]) => regexp.test(entry.key));

        if (!found) {
            return res;
        }
        const [prop, { getKey, getValue = ({ value }) => value }] = found as [K, Prop];
        const key = getKey(entry);

        if (!(key in res)) {
            res[key] = {};
        }
        res[key][prop] = getValue(entry);

        return res;
    }, {});

    for (const key in updates) {
        await processor(key, updates[key]);
    }
};
