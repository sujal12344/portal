import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, ModalHeader, ModalBody, Alert } from 'reactstrap';

import { CardsContainer } from '$/components/Cards';
import Spinner from '$/components/common/Spinner';
import useAuth from '$/hooks/useAuth';
import useUserPageNfts from '$/pages/PortfolioPage/hooks/useUserPageNfts';
import { PortfolioTabs } from '$/pages/PortfolioPage/utils/types';
import MantleSelectorCard from './MantleSelectorCard';

import st from './MantleSelector.module.scss';

interface MantleSelectorProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectMantle: (mantleId: string) => void;
}

const MantleSelector: React.FC<MantleSelectorProps> = ({ isOpen, onClose, onSelectMantle }) => {
    const { t } = useTranslation(['AnimalPage', 'ArtefactsTypes'], { nsMode: 'fallback' });
    const { userAddress } = useAuth();
    const [selectedMantleId, setSelectedMantleId] = useState<string>('');

    if (!userAddress) {
        return null;
    }

    const { data: nfts, isFetched } = useUserPageNfts(PortfolioTabs.ITEM, userAddress, {});

    // Filter for available mantles
    const portfolioData = nfts as any;
    const availableMantles = Array.isArray(portfolioData?.mantles)
        ? portfolioData.mantles.filter((item: any) => item.type === 'MANTLE' && !item.excluded && !item.blacklisted)
        : (portfolioData?.artefacts || []).filter(
              (item: any) => item.name === 'DUCK-MANTLE-0' && !item.lockedIn && !item.blacklisted,
          );

    const handleSelectMantle = useCallback(
        (mantleId: string) => {
            setSelectedMantleId(mantleId);
            onSelectMantle(mantleId);
            onClose();
        },
        [onSelectMantle, onClose],
    );

    const handleClose = useCallback(() => {
        setSelectedMantleId('');
        onClose();
    }, [onClose]);

    return (
        <Modal isOpen={isOpen} size="xl" toggle={handleClose}>
            <ModalHeader toggle={handleClose}>
                <span>{t('vegg_farming.mantle_boost.select_mantle')}</span>
            </ModalHeader>

            <ModalBody>
                <span className={st.description}>{t('vegg_farming.mantle_boost.select_mantle_description')}</span>

                <CardsContainer>
                    {availableMantles.map((mantle) => (
                        <MantleSelectorCard key={mantle.assetId} mantle={mantle} onSelect={handleSelectMantle} />
                    ))}
                </CardsContainer>

                {!isFetched && <Spinner />}

                {availableMantles.length === 0 && isFetched && (
                    <Alert color="warning" className="text-center">
                        {t('vegg_farming.mantle_boost.no_mantles_available')}
                    </Alert>
                )}
            </ModalBody>
        </Modal>
    );
};

export default MantleSelector;
