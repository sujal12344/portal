import TypeFilters from './TypeFilters';
import st from './DynamicFilters.module.scss';
import PropsFilters from './PropsFilters';
import useWindowSize from '$/hooks/useWindowSize';

const DynamicFilters = (): JSX.Element => {
    const { isDesktop } = useWindowSize();

    return (
        <div className={st.mainContainer}>
            {isDesktop && <TypeFilters isDesktop={isDesktop} />}
            <PropsFilters isDesktop={isDesktop} />
        </div>
    );
};
export default DynamicFilters;
