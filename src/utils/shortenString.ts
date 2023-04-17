const shortenString = (string: string, symbolsCount: number): string =>
    `${string.slice(0, symbolsCount)}...${string.slice(-symbolsCount)}`;

export default shortenString;
