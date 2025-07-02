import { ReactNode } from 'react';

const getCheckAll = (currentParam: string[], items: Array<{ name: string; title: ReactNode }>): boolean =>
    currentParam?.length === items.length;

export default getCheckAll;
