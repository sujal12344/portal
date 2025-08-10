import { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

interface Props {
    queryClient: QueryClient;
    children: ReactNode;
}

const ReactQueryProvider = ({ queryClient, children }: Props): JSX.Element => {
    return (
        <QueryClientProvider client={queryClient}>
            {children}

            <ReactQueryDevtools position="bottom" initialIsOpen={false} />
        </QueryClientProvider>
    );
};

export default ReactQueryProvider;
