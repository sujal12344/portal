import { FC, useState } from 'react';
import { Button, Modal, ModalHeader } from 'reactstrap';

import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';
import taskIcon from '$/assets/svg/task-icon.svg';

import st from './UserData.module.scss';

interface Props {
    className?: string;
    farmName?: string;
    link?: string;
    nickname?: string;
    address: string | null;
}

const UserData: FC<Props> = ({ className, farmName, link, nickname, address }) => {
    const canShowMoreData = farmName && link && nickname;
    const [modalTask, setModalTask] = useState(false);

    const toggleTask = () => setModalTask(!modalTask);

    return (
        <MobileScrollerContainer className={className}>
            <div className={st.container}>
                <p className={st.title}>{canShowMoreData ? farmName : address}</p>
                <Button className={st.btn_task} onClick={toggleTask}>
                    <img className={st.btn_img} src={taskIcon} alt="task-icon" />
                </Button>
                <Modal isOpen={modalTask} toggle={toggleTask}>
                    <ModalHeader toggle={toggleTask}>Modal title</ModalHeader>
                </Modal>
                {canShowMoreData && (
                    <a className={st.link} href={link} target="_blank" rel="noreferrer">
                        {nickname}
                    </a>
                )}
            </div>
        </MobileScrollerContainer>
    );
};

export default UserData;
