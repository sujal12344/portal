const getCheckAll = (currentParam: string[], items: Array<{ name: string; title: string }>): boolean =>
    currentParam?.length === items.length;

export default getCheckAll;
