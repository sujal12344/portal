import { FC } from 'react';

import st from './Gradient.module.scss';

const Gradient: FC = ({ children }) => <div className={st.gradient}>{children}</div>;

export default Gradient;
