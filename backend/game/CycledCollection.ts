/* eslint-disable no-param-reassign */
// eslint-disable-next-line import/prefer-default-export

export class CycledCollection<T> {
    private cursor = 0;

    constructor(private readonly moves: T[]) {}

    next(count = 3): T[] {
        const list = new Array<T>();

        if (count <= 0) return list;

        while (count > 0) {
            if (this.cursor >= this.moves.length - 1) {
                this.cursor = 0;
            }
            list.push(this.moves[this.cursor]);
            this.cursor += 1;
            // eslint-disable-next-line no-param-reassign
            count -= 1;
        }

        return list;
    }
}
