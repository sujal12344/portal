import { ReactNode, useEffect, useRef } from 'react';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';
import useAuth from '$/hooks/useAuth';

const TaskCompletionProvider = ({ children }: { children: ReactNode }): JSX.Element => {
    const { userAddress } = useAuth();
    const { data: currentTaskState, checkTaskCompletion } = useTaskCompletionCheck();
    const lastCheckTimeRef = useRef<number>(0);
    const isCheckingRef = useRef<boolean>(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (!userAddress || !currentTaskState || isCheckingRef.current) return;

        const now = Date.now();
        const timeSinceLastCheck = now - lastCheckTimeRef.current;
        const MIN_CHECK_INTERVAL = 60000;

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        if (timeSinceLastCheck < MIN_CHECK_INTERVAL) {
            const delay = MIN_CHECK_INTERVAL - timeSinceLastCheck;
            timeoutRef.current = setTimeout(() => {
                isCheckingRef.current = true;
                lastCheckTimeRef.current = Date.now();
                checkTaskCompletion().finally(() => {
                    isCheckingRef.current = false;
                });
            }, delay);
            return;
        }

        isCheckingRef.current = true;
        lastCheckTimeRef.current = now;
        checkTaskCompletion().finally(() => {
            isCheckingRef.current = false;
        });

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [currentTaskState, userAddress, checkTaskCompletion]);

    return <>{children}</>;
};

export default TaskCompletionProvider;
