import type { SkillNode, SkillItem, SkillId } from '$/types/hunt';

export function isDownDirection(positionA: [number, number], positionB: [number, number]): boolean {
    return positionA[0] + 1 === positionB[0] && positionA[1] === positionB[1];
}

export function isRightDirection(positionA: [number, number], positionB: [number, number]): boolean {
    return positionA[0] === positionB[0] && positionA[1] + 1 === positionB[1];
}

export function getDirections(item: SkillItem, map: Record<SkillId, SkillItem>): SkillNode['directions'] {
    const children = item.refs.map((itemId) => map[itemId]);

    return children.reduce<SkillNode['directions']>((directions, skillItem) => {
        if (isDownDirection(item.position, skillItem.position)) {
            directions.push('down');
        }

        if (isRightDirection(item.position, skillItem.position)) {
            directions.push('right');
        }

        return directions;
    }, []);
}
