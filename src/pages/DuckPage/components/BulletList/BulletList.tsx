import st from './BulletList.module.scss';

interface IProps<I> {
    className?: string;
    items: JSX.Element[];
    getItemKey?: (item: I) => string | number;
    style?: React.CSSProperties;
}

const BulletList = <I,>({ className, items, style }: IProps<I>): JSX.Element | null => {
    if (items.length === 0) {
        return null;
    }

    return (
        <ul className={className} style={style}>
            {items.map((item) => (
                <li key={item.props.i18nKey} className={st.item}>
                    {item}
                </li>
            ))}
        </ul>
    );
};

export default BulletList;
