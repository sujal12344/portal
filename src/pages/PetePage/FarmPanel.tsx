import usePageData from './hooks/usePageData';

const AuctionPanel = (): JSX.Element | null => {
    const { pete: item } = usePageData();
    const petettt = `${item} ttt`;
    return (
        <div className="main-info">
            <div>{{ petettt }}</div>
        </div>
    );
};

export default AuctionPanel;
