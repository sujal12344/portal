import { FC, useEffect, useState } from 'react';
import useWindowSize from '$/hooks/useWindowSize';

import TotalItem from '../TotalItem';
import st from '../../Statistics.module.scss';
import Pagination from '../Pagination';
import StatisticsFilters from '../StatisticsFilters';
import { useLocation } from 'react-router-dom';
import { filteredAndSortedDapps, formatDappTitle } from '../../utils';
import { Trans } from 'react-i18next';
import { Tooltip } from 'reactstrap';
import React from 'react';
import { ADDRESS } from '$shared/constants';
import { getEnv } from '$shared/utils';

const DappsList: FC = () => {
    const dapps = ADDRESS[getEnv().toUpperCase()];
    const [currentPage, setCurrentPage] = useState(1);
    const location = useLocation();
    const [tooltipOpen, setTooltipOpen] = useState('');
    const { isMobile } = useWindowSize();
    const ITEMS_PER_PAGE = isMobile ? 4 : 12;

    const itemList = filteredAndSortedDapps(dapps, location);
    const paginatedDapps = itemList
        .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
        .map(([key, value]) => {
            const formattedValue = Array.isArray(value) ? value.join(', ') : value;
            return [key, formattedValue];
        });

    const totalPages = Math.ceil(itemList.length / ITEMS_PER_PAGE);

    useEffect(() => {
        if (tooltipOpen) {
            const timer = setTimeout(() => {
                setTooltipOpen('');
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [tooltipOpen]);

    return (
        <div className={st.container}>
            <StatisticsFilters
                sortOptArr={['name', 'address']}
                filterOptArr={['incubator', 'breeder', 'farming', 'rebirth']}
                placeholder="Search dApps"
            />

            {paginatedDapps.length > 0 ? (
                <div className={`${st.totals} xmas-bg-dark`}>
                    {paginatedDapps.map(([key, value]) => {
                        const safeId = `address-item-${String(value).replace(/[^a-zA-Z0-9_-]/g, '')}`;

                        return (
                            <React.Fragment key={key}>
                                <TotalItem
                                    title={formatDappTitle(key)}
                                    value={value}
                                    id={safeId}
                                    onClick={() => {
                                        setTooltipOpen(key);
                                        navigator.clipboard.writeText(value);
                                    }}
                                />
                                <Tooltip target={safeId} isOpen={tooltipOpen === key}>
                                    <Trans i18nKey="tooltips.address_copied" ns="PortfolioPage" />
                                </Tooltip>
                            </React.Fragment>
                        );
                    })}
                </div>
            ) : (
                <div className={st.noResults}>No dapps found. Try adjusting your filters.</div>
            )}

            <Pagination currentPage={currentPage} setCurrentPage={setCurrentPage} totalPages={totalPages} />
        </div>
    );
};

export default DappsList;
