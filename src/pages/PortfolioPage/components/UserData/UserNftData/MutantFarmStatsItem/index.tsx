import FarmStatsItem from '../FarmStatsItem';
import st from '../../UserData.module.scss';
import { TGetItem } from '../config';
import { AnimalType } from '$shared/types/animals';
import { useTranslation } from 'react-i18next';
import { uuidV4 } from 'web3-utils';

type Props = { stats: TGetItem[] };

const MutantFarmStatsItem = ({ stats }: Props) => {
    const { t } = useTranslation('PortfolioPage');
    return (
        <>
            {stats
                .filter(({ classNames }) => classNames?.includes(st.count))
                .map(({ icon, value, tooltipText, title, tooltipValues, classNames, tooltipParams }) => (
                    <FarmStatsItem
                        key={uuidV4()}
                        className={st.icon}
                        icon={icon}
                        value={value}
                        tooltipText={tooltipText}
                        tooltipValues={tooltipParams}
                        title={title}
                        nftType={AnimalType.MUTANTS}
                        {...(tooltipValues && { tooltipValues })}
                        itemClassNames={classNames}
                    />
                ))}
            <div>
                <h6>{t('available_to_claim')}</h6>
                <div>
                    {stats
                        .filter(({ classNames }) => classNames?.includes(st.assets))
                        .map(({ icon, value, tooltipText, title, tooltipValues, classNames, tooltipParams }) => (
                            <FarmStatsItem
                                key={uuidV4()}
                                className={st.icon}
                                icon={icon}
                                value={value}
                                tooltipText={tooltipText}
                                tooltipValues={tooltipParams}
                                title={title}
                                nftType={AnimalType.MUTANTS}
                                {...(tooltipValues && { tooltipValues })}
                                itemClassNames={classNames}
                            />
                        ))}
                </div>
            </div>
            <div>
                <h6>{t('farming_power')}</h6>
                <div>
                    {stats
                        .filter(({ classNames }) => classNames?.includes(st.totalFP))
                        .map(({ icon, value, tooltipText, title, tooltipValues, classNames, tooltipParams }) => (
                            <FarmStatsItem
                                key={uuidV4()}
                                className={st.icon}
                                icon={icon}
                                value={value}
                                tooltipText={tooltipText}
                                tooltipValues={tooltipParams}
                                title={title}
                                nftType={AnimalType.MUTANTS}
                                {...(tooltipValues && { tooltipValues })}
                                itemClassNames={classNames}
                            />
                        ))}
                </div>
            </div>
        </>
    );
};

export default MutantFarmStatsItem;
