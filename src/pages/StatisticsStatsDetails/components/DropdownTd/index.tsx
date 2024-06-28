import { FC, useState } from 'react';
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap';

interface IProps {
    title: string;
    value: string;
}

const DropdownTd: FC<IProps> = ({ title, value }) => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const toggle = () => setDropdownOpen(!dropdownOpen);
    return (
        <Dropdown isOpen={dropdownOpen} toggle={toggle}>
            <DropdownToggle caret color="dark">
                {title}
            </DropdownToggle>
            <DropdownMenu dark>
                <DropdownItem>{value}</DropdownItem>
            </DropdownMenu>
        </Dropdown>
    );
};

export default DropdownTd;
