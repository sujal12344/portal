import { ReactNode, useEffect } from 'react';
import useTaskCompletionCheck from '$/hooks/tasks/useTaskCompletionCheck';
import useAuth from '$/hooks/useAuth';

const TaskCompletionProvider = ({ children }: { children: ReactNode }): JSX.Element => {
    const { userAddress } = useAuth();
    const { data: currentTaskState, checkTaskCompletion } = useTaskCompletionCheck();

    useEffect(() => {
        if (!userAddress || !currentTaskState) return;

        checkTaskCompletion();
    }, [currentTaskState, userAddress, checkTaskCompletion]);

    return <>{children}</>;
};

export default TaskCompletionProvider;
