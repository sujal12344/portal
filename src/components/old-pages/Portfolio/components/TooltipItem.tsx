import React, { Component } from 'react';
import { Tooltip } from 'reactstrap';

interface IProps {
    content: JSX.Element;
    children: JSX.Element;
    id: string;
}

interface IState {
    id: string;
    tooltipOpen: boolean;
}

class TooltipItem extends Component<IProps, IState> {
    // static propTypes { content: PropTypes.string }
    state: IState = {
        id: `id4tooltip_${new Date().getUTCMilliseconds()}${Math.floor(Math.random() * 10) + 1}${this.props.id}`,
        tooltipOpen: false,
    };

    toggle = (): void => this.setState(({ tooltipOpen }) => ({ tooltipOpen: !tooltipOpen }));

    render() {
        const { content, ...props } = this.props;
        return [
            <Tooltip
                {...props}
                isOpen={this.state.tooltipOpen}
                toggle={this.toggle}
                target={this.state.id}
                key={this.state.id}
                placement="top"
            >
                {content}
            </Tooltip>,
            React.cloneElement(React.Children.only(this.props.children), {
                id: this.state.id,
                key: this.props.id,
            }),
        ];
    }
}

export default TooltipItem;
