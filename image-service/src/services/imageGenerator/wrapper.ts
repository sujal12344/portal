const wrapper = ({
    contents = '',
    styles = '',
    grayscale = false,
    viewBox = '0 0 510.24 595.28',
}: {
    styles?: string;
    contents?: string;
    grayscale?: boolean;
    viewBox?: string;
}): string => `<?xml version="1.0" encoding="utf-8"?>
<svg
    version="1.1"
    xmlns="http://www.w3.org/2000/svg"
    xmlns:xlink="http://www.w3.org/1999/xlink"
    x="0px"
    y="0px"
    viewBox="${viewBox}"
    style="enable-background:new ${viewBox};${grayscale ? 'filter: grayscale(1);' : ''}"
    xml:space="preserve"
>
<style type="text/css">
${styles}
</style>
${contents}
</svg>
`;

export default wrapper;
