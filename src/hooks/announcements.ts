import { useQuery, useMutation, type UseMutationResult, type QueryKey } from '@tanstack/react-query';

import type { UserAnnouncement } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import userAnnouncementsService from '$/services/api/user-announcements';
import { Announcement } from '$/types';

const userAnnouncementsQueryKey = (
    userAddress: string,
    ...params: [params?: { isNew?: boolean; isViewed?: boolean }]
): QueryKey => ['user', userAddress, 'announcements', ...params];

function transformToAnnouncements(announcements: UserAnnouncement[]): Announcement[] {
    return announcements.map(({ announcement }) => ({
        id: announcement.key,
        imgUrl: announcement.imageUri,
        title: `news.items.${announcement.key}.title`,
        text: `news.items.${announcement.key}.text`,
        releaseDateTime: new Date(announcement.releaseDateTime),
        expireDateTime: new Date(announcement.expireDateTime),
        link: {
            external: announcement.links[0]?.external,
            href: `news.items.${announcement.key}.link.href`,
            text: `news.items.${announcement.key}.link.text`,
        },
    }));
}

export const useUserAnnouncements = (
    params: {
        isNew?: boolean;
        isViewed?: boolean;
    } = {},
) => {
    const { userAddress } = useAuth();

    return useQuery({
        queryKey: userAnnouncementsQueryKey(userAddress, params),
        queryFn: async () => userAnnouncementsService.getAll(userAddress, params),
        select: transformToAnnouncements,
        staleTime: Infinity,
    });
};

export const useUnseenAnnouncements = () =>
    useUserAnnouncements({
        isNew: true,
        isViewed: false,
    });

export const useChangeUserAnnouncement = (): UseMutationResult<
    Partial<UserAnnouncement>,
    unknown,
    { announcementKey: string; isViewed: boolean }
> => {
    const { userAddress, isAuth } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(['user', userAddress, 'announcements']);

    return useMutation<Partial<UserAnnouncement>, unknown, { announcementKey: string; isViewed: boolean }>({
        mutationKey: userAnnouncementsQueryKey(userAddress),
        mutationFn: async ({ announcementKey, isViewed }) => {
            if (!isAuth) {
                return {};
            }
            return userAnnouncementsService.set(userAddress, announcementKey, isViewed);
        },
        onSuccess: async () => invalidateQueryCache(),
    });
};

export const useViewAllUserAnnouncements = (): UseMutationResult<UserAnnouncement[], Error, void> => {
    const { userAddress } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(['user', userAddress, 'announcements']);

    return useMutation<UserAnnouncement[], Error, void>({
        mutationKey: userAnnouncementsQueryKey(userAddress),
        mutationFn: async () => userAnnouncementsService.viewAll(userAddress),
        onSuccess: async () => invalidateQueryCache(),
    });
};
