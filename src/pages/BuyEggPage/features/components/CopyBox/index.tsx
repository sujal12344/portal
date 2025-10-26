import cn from 'classnames';

import Icon from '$/components/common/Icon';
import useCopyToClipboard from '$/hooks/clipboard';

import st from './CopyBox.module.scss';

const checkIcon = '/img/assets/sprite/check.svg';
const copyIcon = '/img/assets/sprite/copy.svg';

interface Props {
    value: string;
    pending?: boolean;
    error?: string;
}

const CopyBox = ({ value, pending, error }: Props): JSX.Element => {
    const { copied, handleCopy } = useCopyToClipboard({ value });

    return (
        <div className={cn(st.box, { [st.pending]: pending, [st.error]: Boolean(error) })}>
            <p className={st.value}>{error || value}</p>

            <button className={st.button} type="button" onClick={handleCopy} disabled={pending || Boolean(error)}>
                <Icon item={copyIcon} className={cn(st.icon, { [st.show]: !copied })} />
                <Icon item={checkIcon} className={cn(st.icon, { [st.show]: copied })} />
            </button>
        </div>
    );
};

export default CopyBox;
