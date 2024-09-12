import React, { FC, SyntheticEvent } from 'react';
import { Pagination, PaginationItem, PaginationLink } from 'reactstrap';
import cn from 'classnames';

interface IProps {
    currentPage: number;
    className?: string;
    pagesNumber: number;
    clickOnPrevPage: (event: SyntheticEvent) => void;
    clickOnNextPage: (event: SyntheticEvent) => void;
    clickOnPage: (num: number, event: SyntheticEvent) => void;
}

const CollapsablePagination: FC<IProps> = ({
    currentPage,
    className,
    pagesNumber,
    clickOnPrevPage,
    clickOnNextPage,
    clickOnPage,
}) => {
    const itemsShown: { head: number[]; body: number[]; tail: number[] } = {
        head: [],
        body: [],
        tail: [],
    };

    if (pagesNumber > 8) {
        const arrayMiddleAddress = Math.round(pagesNumber / 2);

        if (currentPage === 1) {
            itemsShown.head = [1, 2];
        } else if (currentPage === 2) {
            itemsShown.head = [1, 2, 3];
        } else {
            itemsShown.head = [1];
        }

        if (currentPage === pagesNumber - 1) {
            itemsShown.tail = [pagesNumber - 2, pagesNumber - 1, pagesNumber];
        } else if (currentPage === pagesNumber) {
            itemsShown.tail = [pagesNumber - 1, pagesNumber];
        } else {
            itemsShown.tail = [pagesNumber];
        }

        itemsShown.body =
            itemsShown.head.indexOf(currentPage) !== -1 || itemsShown.tail.indexOf(currentPage) !== -1
                ? [arrayMiddleAddress - 1, arrayMiddleAddress, arrayMiddleAddress + 1]
                : [currentPage - 1, currentPage, currentPage + 1];
    }

    if (pagesNumber === 1) {
        return null;
    }

    const renderItem = ({ num }) => (
        <PaginationItem key={num}>
            <PaginationLink
                onClick={(e) => clickOnPage(num, e)}
                className={cn({ active: currentPage === num }, { 'portfolio-pagination-event': currentPage !== num })}
                href="#"
            >
                {num}
            </PaginationLink>
        </PaginationItem>
    );

    return (
        <Pagination size="md" className={className} style={{ justifyContent: 'center' }}>
            {currentPage !== 1 && (
                <PaginationItem disabled={currentPage <= 0}>
                    <PaginationLink
                        previous
                        href="#"
                        onClick={clickOnPrevPage}
                        className="portfolio-pagination-event"
                    />
                </PaginationItem>
            )}

            {pagesNumber < 9 &&
                new Array(pagesNumber).fill(undefined).map((value, index) => renderItem({ num: index + 1 }))}

            {pagesNumber > 8 && (
                <>
                    {itemsShown.head.map((num) => renderItem({ num }))}

                    {itemsShown.body[0] - itemsShown.head[itemsShown.head.length - 1] > 1 && (
                        <span className="pagination-separator">...</span>
                    )}

                    {itemsShown.body.map((num) => renderItem({ num }))}

                    {itemsShown.tail[0] - itemsShown.body[itemsShown.body.length - 1] > 1 && (
                        <span className="pagination-separator">...</span>
                    )}

                    {itemsShown.tail.map((num) => renderItem({ num }))}
                </>
            )}

            {pagesNumber > 0 && currentPage !== pagesNumber && (
                <PaginationItem>
                    <PaginationLink next href="#" onClick={clickOnNextPage} className="portfolio-pagination-event" />
                </PaginationItem>
            )}
        </Pagination>
    );
};

export default CollapsablePagination;
