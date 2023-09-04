import innerHTML from './innerHTML';

// eslint-disable-next-line react/no-danger
const PrivacyPolicyPage = (): JSX.Element => <div dangerouslySetInnerHTML={{ __html: innerHTML }} />;

export default PrivacyPolicyPage;
