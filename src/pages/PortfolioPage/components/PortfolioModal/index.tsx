import SelectAnimalModal from './SelectAnimalModal';
import MoreArtefactsModal from './MoreArtefactsModal';
import { QueryClient } from 'react-query';

const PortfolioModal = ({ queryClient }: { queryClient: QueryClient }) => {
    return (
        <>
            <MoreArtefactsModal />
            <SelectAnimalModal queryClient={queryClient} />
        </>
    );
};

export default PortfolioModal;
