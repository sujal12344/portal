import { FC } from 'react';

import DucklingLifecycle from '$/components/DucklingLifecycle';

import st from './DucklingsContent.module.scss';

const DucklingsContent: FC = () => <DucklingLifecycle className={st.container} />;

export default DucklingsContent;
