export interface ButtonGroupPropsInterface {
    selectBtn: (id: string | number) => void;
    buttons: Array<{
        id: number | string;
        text: string | JSX.Element;
        checked: boolean;
    }>;
    roundMode?: boolean;
    maxWidth?: string;
    type?: 'radio' | 'checkbox';
}
