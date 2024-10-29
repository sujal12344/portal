import { useRecoilValue } from 'recoil';

import PerchList from '$/components/PerchBlock/PerchList/PerchList';

import { PERCH_LIST_MODAL_TYPE } from '../../constants';
import { perchListModalTypeAtom } from '../../state/modals';
import PerchListModalTemplate from './PerchListModalTemplate';

const PerchListModal = (): JSX.Element | null => {
    const currentModelType = useRecoilValue(perchListModalTypeAtom);
    if (currentModelType) {
        return (
            <PerchListModalTemplate type={PERCH_LIST_MODAL_TYPE.SELECT_PERCH_TO_BUY}>
                <PerchList />
            </PerchListModalTemplate>
        );
    }

    return null;
};

export default PerchListModal;
