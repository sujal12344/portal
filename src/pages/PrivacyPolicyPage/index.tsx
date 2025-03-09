import innerHTML from './innerHTML';

const PrivacyPolicyPage = (): JSX.Element => <div dangerouslySetInnerHTML={{ __html: innerHTML }} />;

export default PrivacyPolicyPage;
