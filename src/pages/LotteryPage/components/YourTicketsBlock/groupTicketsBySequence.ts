export default function groupe(tickets: string[]): string[] {
    const groupeBySequence = tickets
        .sort((a, b) => Number(a) - Number(b))
        .reduce((arr, valString, i, a) => {
            const val = Number(valString);
            if (!i || val !== Number(a[i - 1]) + 1) arr.push([]);
            arr[arr.length - 1].push(+val);
            return arr;
        }, [] as number[][]);
    return groupeBySequence.map((arr) => (arr.length >= 2 ? `${arr[0]} - ${arr[arr.length - 1]}` : `${arr[0]}`));
}
