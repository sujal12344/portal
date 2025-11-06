/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Web3Eth } from 'web3-eth';
import { fromWei, padLeft, hexToBytes, AbiItem } from 'web3-utils';
import { encodeFunctionSignature, decodeParameters } from 'web3-eth-abi';
import { MerkleTree } from 'merkletreejs';
import type { create as wavesCreate } from '@waves/node-api-js';
import { Buffer } from 'buffer';
import { getAddress, getAssetID, getEthAdress, getEthToken, getEthVars } from '$shared/domain/constants';
import { Assets, ETHEREUM_ASSETS, EthereumAssets } from '$shared/constants';
import { getEnv, isDevEnv } from '$shared/utils';
import { NODE_URL, UNIT0_RPC_URL } from '$/constants';
import { ETH_DECIMALS, PRD_ONLY_ETH_ASSETS } from '$shared/constants/assets';
import { EventEmitter } from 'events';
import { ERC_20, bridge_abi, token_abi } from '$/services/ethereum/bridge-abi';
declare global {
    interface Window {
        ethereum: any;
    }
}

export interface BridgeTransactionData {
    txHash: string;
    blockHash: string;
    bridgeAddress: string;
    otherBridgeAddress: string;
    clAccountPKHashBytes?: Uint8Array;
    amount: string;
    userAddress: string;
    type: 'native' | 'token';
    tokenAddress?: string;
    clTo?: string;
    decimals?: number;
    tokenName?: string;
}

let web3Instance: Web3Eth | undefined;
async function getWeb3(): Promise<Web3Eth> {
    if (!web3Instance && typeof window !== 'undefined' && window.ethereum) {
        const { Web3Eth } = await import('web3-eth'); // import dinâmico
        web3Instance = new Web3Eth(window.ethereum);
    }
    return web3Instance as Web3Eth;
}

export async function sleep(ms: number): Promise<void> {
    return new Promise<void>((resolve) => setTimeout(resolve, ms));
}
export interface User {
    address: string;
}
export function parseBlockMeta(response: any): EcBlockContractInfo {
    // @ts-ignore: Property 'value' does not exist on type 'object'.
    // Leave for now for debug
    const rawMeta = response.result.value;
    return {
        chainHeight: rawMeta._1.value,
        epochNumber: rawMeta._2.value,
    };
}

export async function chainContractCurrFinalizedBlock(
    wavesApi: WavesApi,
    chainContractAddress: string,
): Promise<EcBlockContractInfo> {
    // @ts-ignore: Property 'value' does not exist on type 'object'.
    return parseBlockMeta(
        await wavesApi.utils.fetchEvaluate(chainContractAddress, `blockMeta(getStringValue("finalizedBlock"))`),
    );
}
export interface EcBlockContractInfo {
    chainHeight: number;
    epochNumber: number;
}
export type WavesApi = ReturnType<typeof wavesCreate>;

class MetaMaskService extends EventEmitter {
    private static instance: MetaMaskService;
    private web3?: Web3Eth;
    private ethereum: any;
    private wavesBlake2b;
    private user: User = {
        address: '',
    };
    private readonly topicsMerged = [
        '0xa1c5906bb7b8a0c21149c912eb63f5b7f8a4ea3b1b46f5538f8c5936cdf963f4',
        '0xfeadaf04de8d7c2594453835b9a93b747e20e7a09a7fdb9280579a6dbaf131a8',
    ];
    private chainContractAddress = getAddress('BRIDGE_CHAIN_CONTRACT');
    private nativeBridge = getEthAdress('UNIT0_NATIVE_BRIDGE');
    private tokenBridge = getEthAdress('UNIT0_TOKEN_BRIDGE');
    public userBalance;
    public unit0ChainId = getEthVars('UNIT0_CHAIN_ID');
    private contractCache: Map<string, any> = new Map();
    private blockMetaCache: Map<string, EcBlockContractInfo> = new Map(); // Cache for block metadata
    private constructor() {
        super();
    }

    public async init() {
        if (!window.ethereum) {
            throw new Error('MetaMask não disponível');
        }

        this.ethereum = window.ethereum;
        this.web3 = await getWeb3();

        if (this.ethereum && typeof this.ethereum.setMaxListeners === 'function') {
            this.ethereum.setMaxListeners(200);
        }
        const { blake2b: wavesB2B } = await import('@waves/ts-lib-crypto');
        this.wavesBlake2b = wavesB2B;
        this.ethereum.on('connect', this.handleConnect);
        this.ethereum.on('accountsChanged', this.handleAccountsChanged);
        this.ethereum.on('chainChanged', this.handleChainChanged);
        this.ethereum.on('message', this.handleBlockUpdate);
    }

    public async connectWallet() {
        try {
            // Step 1: Ask MetaMask to re-prompt for permission
            await window.ethereum.request({
                method: 'wallet_requestPermissions',
                params: [{ eth_accounts: {} }],
            });

            // Step 2: Get the current account (now guaranteed to be the selected one)
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            const currentAccount = accounts[0];
        } catch (err) {
            console.error('Connection error:', err);
        }
    }

    public disconnect() {
        if (this.ethereum) {
            this.ethereum.removeListener('message', this.handleBlockUpdate);
            this.setUserAddress('');
            this.user.address = '';
            this.userBalance = undefined;
            this.contractCache.clear();
        }
    }

    private handleConnect = async (accounts: string[]) => {
        const currentChainId = this.getChainId();
        if (currentChainId !== this.unit0ChainId) {
            await this.switchOrAddChain();
        }
        if (!accounts.length) return;
        this.setUserAddress(accounts[0]);
    };

    private handleAccountsChanged = async (accounts: string[]) => {
        if (accounts.length === 0) {
            this.disconnect();
        } else {
            await this.handleConnect(accounts);
        }
    };

    private handleChainChanged = async (_chainId: string) => {
        const currentChainId = this.getChainId();
        if (currentChainId !== this.unit0ChainId) {
            await this.switchOrAddChain();
        }
    };

    private handleBlockUpdate = async (message: any) => {
        if (message.type === 'eth_subscription' && this.user.address) {
            await this.getUserBalance();
        }
    };

    public isMetaMaskInstalled = () => {
        //Have to check the ethereum binding on the window object to see if it's installed
        const { ethereum } = window;
        return Boolean(ethereum && ethereum.isMetaMask);
    };

    public async connect() {
        if (!this.isMetaMaskInstalled()) {
            throw new Error('MetaMask is not installed.');
        }

        try {
            const accounts = await this.ethereum.request({
                method: 'eth_requestAccounts',
            });

            this.setUserAddress(accounts[0]);
        } catch (error) {
            console.error('Error connecting to MetaMask:', error);
            throw error;
        }
    }

    public async switchOrAddChain() {
        if (!this.ethereum) {
            throw new Error('Ethereum provider not available.');
        }

        try {
            await this.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: this.unit0ChainId }],
            });
        } catch (error: any) {
            if (error.code === 4902) {
                try {
                    await this.ethereum.request({
                        method: 'wallet_addEthereumChain',
                        params: [
                            {
                                chainId: this.unit0ChainId,
                                chainName: isDevEnv() ? 'Unit Zero Testnet' : 'Unit Zero',
                                nativeCurrency: {
                                    name: 'UNIT0',
                                    symbol: 'UNIT0',
                                    decimals: 18,
                                },
                                rpcUrls: [UNIT0_RPC_URL],
                                blockExplorerUrls: [],
                            },
                        ],
                    });
                } catch (error: any) {
                    if (error.code === -32603) {
                        // Leave for now error happens in unit explorer as well
                    } else {
                        console.error('Failed to add chain:', error);
                        throw error;
                    }
                }
            } else {
                console.error('Failed to switch chain:', error);
                throw error;
            }
        }
    }

    public async addAllTokens() {
        const tokens = ETHEREUM_ASSETS[getEnv().toUpperCase()];
        const storageKey = `ImportedAssets:${this.user.address}`;
        const importedRaw = localStorage.getItem(storageKey);
        const importedTokens: string[] = importedRaw ? JSON.parse(importedRaw) : [];

        await this.getUserBalance();

        const tokenEntries = Object.entries(tokens).filter(([token, address]) => {
            const isPrdToken = !isDevEnv() && PRD_ONLY_ETH_ASSETS.includes(token);

            if (address === '' || isPrdToken) return false;
            if (importedTokens.includes(token)) return false;

            return true;
        });

        const importedNow: string[] = [];

        await Promise.allSettled(
            tokenEntries.map(async ([token, address]) => {
                const symbol = token === 'TRANSITUM' ? 'TNM' : token;
                const decimals = ETH_DECIMALS[token];

                const balanceObj = this.getTokenBalance(token);
                const balance = balanceObj ? balanceObj.amount : 0;

                if (balance <= 0) return;

                try {
                    await this.addToken(symbol, address as string, decimals);
                    importedNow.push(token);
                } catch (e) {
                    console.error('error on import the following Token:', symbol, e);
                }
            }),
        );

        const updatedTokens = [...new Set([...importedTokens, ...importedNow])];
        localStorage.setItem(storageKey, JSON.stringify(updatedTokens));
    }

    public async addToken(token: string | null, address: string, decimals: number) {
        await this.ethereum.request({
            method: 'wallet_watchAsset',
            params: {
                type: 'ERC20',
                options: {
                    address: address,
                    decimals: decimals,
                    symbol: token,
                },
            },
        });
    }

    public async getUserBalance() {
        const assets = ETHEREUM_ASSETS[getEnv().toUpperCase()];

        if (!this.web3) {
            throw new Error('Metamask is not installed');
        }
        const balances = Object.keys(assets).map(async (token) => {
            const balance =
                token === 'UNIT0'
                    ? fromWei(await this.web3!.getBalance(this.user.address), 'ether')
                    : await this.getBalance(assets[token]);

            const decimals = token === 'UNIT0' ? 0 : ETH_DECIMALS[token];
            return { token, amount: Number(balance) / Math.pow(10, decimals) };
        });
        this.userBalance = await Promise.all(balances);
        this.emit('balanceUpdated', this.userBalance);
    }

    private async getBalance(tokenAddress: string) {
        try {
            let tokenContract = this.contractCache.get(tokenAddress);
            if (!tokenContract) {
                const { Contract } = await import('web3-eth-contract');
                tokenContract = new Contract(ERC_20 as AbiItem[], tokenAddress, { provider: window.ethereum });
                this.contractCache.set(tokenAddress, tokenContract);
            }
            const balance = await tokenContract.methods.balanceOf(this.user.address).call();
            return balance;
        } catch (error) {
            console.error('Error fetching token balance:', error);
        }
        return 0;
    }

    public getTokenBalance(asset: string) {
        return this.userBalance?.find((token) => {
            return token.token === asset;
        });
    }

    public async waitForUpdatedTokenBalance(
        asset: string,
        previous: number,
        retries = 8,
        delay = 3000,
    ): Promise<number> {
        for (let i = 0; i < retries; i++) {
            await this.getUserBalance();
            const tokenBalance = this.getTokenBalance(asset);
            if (tokenBalance) {
                const current = tokenBalance.amount;
                if (previous !== current) return current;
            }
            const currentDelay = i < 5 ? delay : delay * Math.min(2, 1 + i / 10);
            await new Promise((r) => setTimeout(r, currentDelay));
        }
        throw new Error('Token balance did not update in time');
    }

    public getChainId() {
        return this.ethereum.chainId;
    }

    public blake2b(buffer: Buffer): Buffer {
        const arr = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
        const hashedArr = this.wavesBlake2b(arr);
        return Buffer.from(hashedArr.buffer, hashedArr.byteOffset, hashedArr.byteLength);
    }

    public async sendToNativeM(
        bridge_address: string,
        other_bridge_address: string,
        clAccountPKHashBytes: Uint8Array,
        amountSmall: number,
    ) {
        const { Contract } = await import('web3-eth-contract');
        const amount = amountSmall * Math.pow(10, 18);
        const amountString = amount.toLocaleString('fullwide', { useGrouping: false });
        const sc = new Contract(bridge_abi as AbiItem[], bridge_address, { provider: window.ethereum });
        const result = await sc.methods.sendNative(clAccountPKHashBytes).send({
            from: this.user.address,
            value: amountString,
        });

        const txData: BridgeTransactionData = {
            txHash: result.transactionHash,
            blockHash: result.blockHash,
            bridgeAddress: bridge_address,
            otherBridgeAddress: other_bridge_address,
            clAccountPKHashBytes,
            amount: amountString,
            userAddress: this.user.address,
            type: 'native',
        };
        this.saveTransactionData(txData);
        return txData;
    }

    public async sendNativeProof(tx: BridgeTransactionData) {
        if (!this.web3) {
            throw new Error('Metamask is not installed');
        }

        const logsInElBlock = await this.web3.getPastLogs({
            blockHash: tx.blockHash,
            address: [tx.bridgeAddress, tx.otherBridgeAddress],
            topics: [this.topicsMerged],
        });

        const withdrawIndex = this.findWithdrawIndex(logsInElBlock, tx.txHash);
        if (withdrawIndex === -1) {
            throw new Error(`Log matching data ${tx.txHash} not found in logsInElBlock.`);
        }

        const emptyHashedLeaf = this.blake2b(Buffer.from([0]));

        const initialHashes = logsInElBlock.map((log) => {
            const dataBuffer = Buffer.from((log as any).data.slice(2), 'hex');
            return this.blake2b(dataBuffer);
        });

        const logsLength = initialHashes.length;
        const totalLeaves = 1024;

        const leaves = initialHashes.concat(Array(totalLeaves - logsLength).fill(emptyHashedLeaf));

        const merkleTree = new MerkleTree(leaves, this.blake2b.bind(this));
        const proofs = merkleTree.getProof(leaves[withdrawIndex]);
        const { create: wavesCreate } = await import('@waves/node-api-js');

        const wavesApi = wavesCreate(NODE_URL);
        const withdrawBlockMeta = await this.waitForEcBlock(wavesApi, this.chainContractAddress, tx.blockHash);

        await this.repeat(async () => {
            const currFinalizedBlock = await chainContractCurrFinalizedBlock(wavesApi, this.chainContractAddress);
            return currFinalizedBlock.chainHeight < withdrawBlockMeta.chainHeight ? null : true;
        }, 10_000);

        const amountBigInt = BigInt(tx.amount);
        const adjustedAmount = Number(amountBigInt / 10n ** 10n); // 10^10

        const args = [
            { type: 'string', value: tx.blockHash.slice(2) },
            {
                type: 'list',
                value: proofs.map((x) => ({
                    type: 'binary',
                    value: x.data.toString('base64'),
                })),
            },
            { type: 'integer', value: withdrawIndex },
            { type: 'integer', value: adjustedAmount },
        ];

        return args;
    }

    public async sendTokenM(
        bridge_address: string,
        other_bridge_address: string,
        token: string,
        clTo: string,
        amountSmall: number,
        setApprove?: (number) => void,
    ): Promise<BridgeTransactionData> {
        const { Contract } = await import('web3-eth-contract');
        const sc = new Contract(token_abi as AbiItem[], bridge_address, { provider: window.ethereum });
        const token_address = getEthToken(token as keyof EthereumAssets);
        const tokenContract = new Contract(ERC_20 as AbiItem[], token_address, { provider: window.ethereum });

        const tokenDecimal = await tokenContract.methods.decimals().call();
        const decimals = Number(tokenDecimal);
        const amount = amountSmall * Math.pow(10, decimals);
        setApprove && setApprove(1);
        const amountString = amount.toLocaleString('fullwide', { useGrouping: false });
        await tokenContract.methods.approve(bridge_address, amountString).send({ from: this.user.address });
        setApprove && setApprove(3);

        const result = await sc.methods
            .bridgeERC20(token_address, clTo, amountString)
            .send({ from: this.user.address });

        const multiplier = token === 'WAVES' ? Math.pow(10, 10) : 1;
        const finalAmount = amount * multiplier;
        const finalAmountString = finalAmount.toLocaleString('fullwide', { useGrouping: false });

        const txData: BridgeTransactionData = {
            txHash: result.transactionHash,
            blockHash: result.blockHash,
            bridgeAddress: bridge_address,
            otherBridgeAddress: other_bridge_address,
            amount: finalAmountString,
            userAddress: this.user.address,
            type: 'token',
            tokenAddress: token_address,
            clTo,
            decimals,
            tokenName: token,
        };

        this.saveTransactionData(txData);
        return txData;
    }

    public async sendTokenProof(tx: BridgeTransactionData) {
        const wavesTokenAddress = getAssetID(tx.tokenName as keyof Assets);

        if (!this.web3) {
            throw new Error('Metamask is not installed');
        }

        const logsInElBlock = await this.web3.getPastLogs({
            blockHash: tx.blockHash,
            address: [tx.bridgeAddress, tx.otherBridgeAddress],
            topics: [this.topicsMerged],
        });

        const withdrawIndex = this.findWithdrawIndex(logsInElBlock, tx.txHash);
        if (withdrawIndex === -1) {
            throw new Error(`Log matching data ${tx.txHash} not found in logsInElBlock.`);
        }

        const emptyHashedLeaf = this.blake2b(Buffer.from([0]));
        const amountBigInt = Number(tx.amount);
        const leafHash = this.blake2b(this.encodeData(tx.tokenAddress ?? '', tx.clTo ?? '', amountBigInt));

        const logsLength = logsInElBlock.length;
        const totalLeaves = 1024;
        const leaves = Array.from({ length: totalLeaves }, (_, i) => (i < logsLength ? leafHash : emptyHashedLeaf));
        const merkleTree = new MerkleTree(leaves, this.blake2b.bind(this));
        const proofs = merkleTree.getProof(leaves[withdrawIndex]);
        const { create: wavesCreate } = await import('@waves/node-api-js');

        const wavesApi = wavesCreate(NODE_URL);

        await this.repeat(async () => {
            const withdrawBlockMeta = await this.waitForEcBlock(wavesApi, this.chainContractAddress, tx.blockHash);
            const currFinalizedBlock = await chainContractCurrFinalizedBlock(wavesApi, this.chainContractAddress);
            // console.log('Current finalized block:', currFinalizedBlock.chainHeight);
            // console.log('Waiting to finalize the block:', withdrawBlockMeta.chainHeight);
            return currFinalizedBlock.chainHeight < withdrawBlockMeta.chainHeight ? null : true;
        }, 10_000);

        const args = [
            { type: 'string', value: tx.blockHash.slice(2) },
            {
                type: 'list',
                value: proofs.map((x) => ({
                    type: 'binary',
                    value: x.data.toString('base64'),
                })),
            },
            { type: 'integer', value: withdrawIndex },
            {
                type: 'integer',
                value: Number(BigInt(tx.amount) / BigInt(10 ** 10)), // 10^10 - see EL_TO_CL_RATIO in bridge.sol
            },
            { type: 'string', value: wavesTokenAddress },
        ];

        return args;
    }

    public async checkCurrentProof(tx?: BridgeTransactionData) {
        if (!tx) return;
        const { create: wavesCreate } = await import('@waves/node-api-js');

        const wavesApi = wavesCreate(NODE_URL);

        let withdrawBlockMeta = this.blockMetaCache.get(tx.blockHash);
        if (!withdrawBlockMeta) {
            withdrawBlockMeta = await this.waitForEcBlock(wavesApi, this.chainContractAddress, tx.blockHash);
            this.blockMetaCache.set(tx.blockHash, withdrawBlockMeta);
        }

        const currFinalizedBlock = await chainContractCurrFinalizedBlock(wavesApi, this.chainContractAddress);
        return { currentBlock: currFinalizedBlock.chainHeight, withdrawBlock: withdrawBlockMeta.chainHeight };
    }

    public async estimateGasPrice(minBlocks = 5): Promise<bigint> {
        if (!this.web3) {
            throw new Error('Metamask is not installed');
        }

        const height = Number(await this.web3.getBlockNumber());
        const blockCount = Math.max(minBlocks, Math.min(20, height));

        const gasPriceByPpi = BigInt(await this.web3.getGasPrice());

        const feeHistory = await this.web3.getFeeHistory(blockCount, 'latest', []);
        const gasPricesHistory: bigint[] = feeHistory.baseFeePerGas.map((fee) => fee);

        let gasPrice: bigint;
        if (gasPricesHistory.length > 0) {
            const averagePrice = gasPricesHistory.reduce((acc, fee) => acc + fee, 0n) / BigInt(gasPricesHistory.length);
            gasPrice = averagePrice > gasPriceByPpi ? averagePrice : gasPriceByPpi;
        } else {
            gasPrice = gasPriceByPpi;
        }

        return (gasPrice * 110n) / 100n;
    }

    public async repeat<T>(f: () => Promise<T | undefined>, interval: number): Promise<T> {
        let result: T | undefined;

        while (true) {
            result = await f();
            if (result === null || result === undefined) {
                await sleep(interval);
            } else {
                return result;
            }
        }
    }

    public async waitForEcBlock(
        wavesApi: WavesApi,
        chainContractAddress: string,
        blockHash: string,
    ): Promise<EcBlockContractInfo> {
        const getBlockData = async () => {
            try {
                return parseBlockMeta(
                    await wavesApi.utils.fetchEvaluate(chainContractAddress, `blockMeta("${blockHash.slice(2)}")`),
                );
            } catch (e) {
                console.error('Error while fetching block data:', e);
                return undefined;
            }
        };
        return await this.repeat(getBlockData, 2000);
    }

    public getUser() {
        return this.user;
    }

    private setUserAddress(address: string) {
        this.user.address = address;
        this.getUserBalance();
        this.emit('addressChanged', address);
    }

    // Helper function to pad a hex string to 32 bytes
    public padTo32Bytes(hex: string): string {
        return padLeft(hex, 64); // 64 hex chars = 32 bytes
    }

    // Function to encode the data
    public encodeData(localToken: string, clTo: string, clAmount: number): Buffer {
        const pad32 = (hex: string): Buffer => {
            const stripped = hexToBytes(hex.startsWith('0x') ? hex : '0x' + hex);
            const buf = Buffer.from(stripped);
            const padded = Buffer.alloc(32);
            buf.copy(padded, 32 - buf.length); // right pad (Python's rjust)
            return padded;
        };
        function toBytes32BigEndianUnsigned(cl_amount: number): Uint8Array {
            const bytes = new Uint8Array(32); // Initialized with 0s

            for (let i = 0; i < 8; i++) {
                // Extract byte from the number, from most to least significant
                const shift = 8 * (7 - i);
                bytes[24 + i] = (cl_amount >> shift) & 0xff;
            }

            return bytes;
        }

        const localTokenBytes = pad32(localToken);
        const clToBytes = pad32(clTo);

        const clAmountBuffer = toBytes32BigEndianUnsigned(clAmount);

        return Buffer.concat([localTokenBytes, clToBytes, clAmountBuffer]);
    }

    public saveTransactionData(data: BridgeTransactionData) {
        const key = `bridgeTx:${data.txHash}`;
        const storageData = {
            ...data,
            clAccountPKHashBytes: data.clAccountPKHashBytes ? Array.from(data.clAccountPKHashBytes) : undefined,
        };
        localStorage.setItem(key, JSON.stringify(storageData));
    }

    public getTransaction(): BridgeTransactionData | null {
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key?.startsWith('bridgeTx:')) {
                return JSON.parse(localStorage.getItem(key) || '');
            }
        }
        return null;
    }

    public clearTransaction(txHash: string, blockHash?: string): void {
        localStorage.removeItem(`bridgeTx:${txHash}`);
        // Clear block meta cache for this transaction if blockHash provided
        if (blockHash) {
            this.blockMetaCache.delete(blockHash);
        }
    }

    public async getTransactionByHash(txHash: string) {
        if (!this.web3) {
            throw new Error('Metamask is not installed');
        }

        const data = this.web3.getTransaction(txHash);
        return data;
    }

    public getTransactionType(input: string): 'token' | 'native' | null {
        const selector = input.slice(0, 10);
        const BRIDGE_ERC20 = encodeFunctionSignature('bridgeERC20(address,address,uint256)');
        const SEND_NATIVE = encodeFunctionSignature('sendNative(bytes20)');
        if (selector === BRIDGE_ERC20) {
            return 'token';
        } else if (selector === SEND_NATIVE) {
            return 'native';
        }
        return null;
    }

    public async getTransactionDataByHash(txHash: string): Promise<BridgeTransactionData | null> {
        const data = await this.getTransactionByHash(txHash);
        if (!data) return null;

        const type = this.getTransactionType(data.input);
        if (type === 'token') {
            try {
                const decoded = decodeParameters(['address', 'address', 'uint256'], data.input.slice(10));
                const token = decoded[0];
                const clTo = decoded[1];
                const elAmount = decoded[2] as number;
                const assets = ETHEREUM_ASSETS[getEnv().toUpperCase()];
                const tokenName = Object.keys(assets).find((key) => assets[key] === token);

                const txData: BridgeTransactionData = {
                    txHash,
                    blockHash: data.blockHash as string,
                    bridgeAddress: this.tokenBridge,
                    otherBridgeAddress: this.nativeBridge,
                    amount: elAmount.toString(),
                    userAddress: data.from,
                    type,
                    tokenName,
                    tokenAddress: token as string,
                    clTo: clTo as string,
                };
                return txData;
            } catch (error) {
                throw new Error('Tx data not found.');
            }
        } else if (type === 'native') {
            try {
                const decoded = decodeParameters(['bytes20'], data.input.slice(10));
                const clTo = decoded[0];
                const amount = data.value;

                const txData: BridgeTransactionData = {
                    txHash,
                    blockHash: data.blockHash as string,
                    bridgeAddress: this.nativeBridge,
                    otherBridgeAddress: this.tokenBridge,
                    amount: amount.toString(),
                    userAddress: data.from,
                    type,
                    clTo: clTo as string,
                };
                return txData;
            } catch (error) {
                throw new Error('Tx data not found.');
            }
        }

        return null;
    }

    private findWithdrawIndex(logs: any[], txHash: string) {
        const withdrawIndex = logs.findIndex((log) => {
            return log.transactionHash == txHash;
        });
        return withdrawIndex;
    }

    public static getInstance(): MetaMaskService {
        if (!MetaMaskService.instance) {
            MetaMaskService.instance = new MetaMaskService();
        }

        return MetaMaskService.instance;
    }
}

export default MetaMaskService;
