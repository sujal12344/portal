import cn from 'classnames';
import './LinearBlock.scss';

interface IProps {
    title: string;
    children: JSX.Element | JSX.Element[];
    hidden?: boolean;
    bgColor?: string;
    paintPercentage?: number;
    childrenBackgroundColor?: string;
    classNames?: string;
}

const LinearBlock = (props: IProps): JSX.Element => {
    const { title, paintPercentage, hidden, bgColor, childrenBackgroundColor, children, classNames } = props;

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
                <div
                    className={cn('linear-block__children__content', classNames)}
                    style={{
                        backgroundColor: childrenBackgroundColor,
                    }}
                >
                    {children}
                </div>
            </div>
        </div>
    );
};

export default LinearBlock;
