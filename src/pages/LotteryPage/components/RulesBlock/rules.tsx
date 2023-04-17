export default [
    {
        title: '1. Tickets',
        description: (
            <>
                <p>
                    Players buy raffle tickets in unlimited quantities. Tickets are assigned a serial number. When
                    buying several tickets at once, they are assigned consecutive numbers.{' '}
                </p>
                <p>
                    For example, when buying 5 tickets, their numbers will be 1-5 or 21-25, etc., and not random
                    scattered numbers.
                </p>
            </>
        ),
    },
    {
        title: '2. Prizes',
        description: (
            <>
                <p>Prizes and their quantities depend on the total number of tickets purchased by all players.</p>
                <p>
                    The more tickets purchased, the more valuable prizes will be drawn. Upon reaching a certain number
                    of sold tickets, a new prize will be unlocked.
                </p>
            </>
        ),
    },
    {
        title: '3. Distribution',
        description: (
            <>
                <p>
                    After the end of the raffle, each unlocked prize will be selected using a randomizer of numbers.
                    There will be one winner for each prize.
                </p>
                <p>The winners will be notified of their prizes, after which the prizes will be distributed.</p>
            </>
        ),
    },
];
