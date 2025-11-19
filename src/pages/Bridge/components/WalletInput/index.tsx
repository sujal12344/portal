import st from './WalletInput.module.css';

const WalletInput = ({ logo, value = '', readOnly = true }) => {
    return (
        <div className={st.walletInput}>
            {logo && <img className={st.logo} src={logo} alt="logo" />}
            <input type="text" readOnly={readOnly} value={value} className={'input-field-event'} />
        </div>
    );
};

export default WalletInput;
