import ExchangesListView from '../features/views/ExchangesListView';
import st from './ExchangeContent.module.scss';

const ExchangeContent = (): JSX.Element => <ExchangesListView className={st.list} />;

export default ExchangeContent;
