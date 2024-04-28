import { VFC, ComponentProps } from 'react';

import Dropdown from '$/components/Dropdown';

import st from './SortBy.module.scss';

interface Props {
    options: ComponentProps<typeof Dropdown>['items'];
    current: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onClick: any;
}

const SortBy: VFC<Props> = ({ options, current, onClick }) => (
    <div className={st.sort}>
        Sorted by&nbsp;
        <Dropdown
            className={st.dropdown}
            currentClassName={st.current}
            optionClassName={st.option}
            current={current}
            items={options}
            onClick={onClick}
        />
    </div>
);

export default SortBy;
