import React from 'react';

const DangerContent = ({
    children,
    ...props
}: React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement> & {
    children: string;
}): JSX.Element => <div {...props} dangerouslySetInnerHTML={{ __html: children }} />;

export default DangerContent;
