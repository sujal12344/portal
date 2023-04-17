import NotFoundException from '../exceptions/NotFoundException';
import transactionsRepository from '../repository/transactions-repository';

class TransactionsServices {
    async getTransaction(txId: string) {
        const tx = await transactionsRepository.getTransaction(txId);

        if (!tx) {
            throw new NotFoundException(`Cannot find transaction with txId ${txId}`);
        }

        return tx;
    }

    async getTransactionStatus(txId: string) {
        const exists = await transactionsRepository.getTransactionExistence(txId);

        return exists ? { txId, status: 'successful' } : { txId, status: 'unavailable' };
    }
}

const transactionsServices = new TransactionsServices();

export default transactionsServices;
