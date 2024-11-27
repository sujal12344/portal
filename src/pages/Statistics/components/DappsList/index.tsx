import { FC } from 'react';

import { capitalize } from '$shared/utils';

import useDappsList from '../../hooks/useDappsList';
import TotalItem from './TotalItem';
import st from './DappsList.module.scss';

const DappsList: FC = () => {
    const { data: dapps = {} } = useDappsList();

    const formatDappTitle = (title: string) => {
        let newTitle = title.replaceAll('_', ' ').toLowerCase();
        newTitle = newTitle
            .split(' ')
            .map((word) => capitalize(word))
            .join(' ');
        return newTitle;
    };

    return (
        <div className={st.mainContainer}>
            {Object.values(dapps).map((item) =>
                Object.entries(item).map(([key, value]) => (
                    <TotalItem key={key} title={formatDappTitle(key)} value={value} />
                )),
            )}
        </div>
    );
};

export default DappsList;
