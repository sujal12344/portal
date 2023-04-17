export interface Announcement {
    id: string;
    imgUrl: string;
    expireDateTime: Date;
    releaseDateTime: Date;
    title: string;
    text: string;
    link: {
        external?: boolean;
        href: string;
        text: string;
    };
}
