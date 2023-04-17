import React, { ReactNode } from 'react';

import st from './BulletList.module.scss';

interface Props {
    children: ReactNode;
}

const BulletListItem = ({ children }: Props): JSX.Element => <li className={st.item}>{children}</li>;

export default BulletListItem;
