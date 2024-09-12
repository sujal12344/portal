import ExchangesListView from '../features/views/ExchangesListView';
import st from './ExchangeContent.module.scss';

const ExchangeContent = (): JSX.Element => <ExchangesListView className={`${st.list} buy-egg-page-list-event`} />;

export default ExchangeContent;
