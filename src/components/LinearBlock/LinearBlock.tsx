import './LinearBlock.scss';

interface IProps {
    title: string;
    children: JSX.Element | JSX.Element[];
    hidden?: boolean;
    bgColor?: string;
    paintPercentage?: number;
    childrenBackgroundColor?: string;
}

const LinearBlock = (props: IProps): JSX.Element => {
    const { title, paintPercentage, hidden, bgColor, childrenBackgroundColor, children } = props;

    return (
        <div className="linear-block" hidden={hidden}>
            {!!paintPercentage && (
                <div
                    className="linear-block__level"
                    style={{
                        width: `${paintPercentage}%`,
                        background: `${bgColor}`,
                    }}
                />
            )}

            <div className="linear-block__children">
                <span className="linear-block__children__title">{title}</span>
                <span
                    className="linear-block__children__content"
                    style={{
                        backgroundColor: childrenBackgroundColor,
                    }}
                >
                    {children}
                </span>
            </div>
        </div>
    );
};

export default LinearBlock;
