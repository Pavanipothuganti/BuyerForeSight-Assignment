export type SortDirection = 'asc' | 'desc';

export function sortData<T>(data: T[], key: string, direction: SortDirection): T[] {
    return [...data].sort((a, b) => {
        let aValue: any = key.includes('.')
            ? key.split('.').reduce((obj, k) => obj[k], a as any)
            : (a as any)[key];

        let bValue: any = key.includes('.')
            ? key.split('.').reduce((obj, k) => obj[k], b as any)
            : (b as any)[key];

        if (typeof aValue === 'string') aValue = aValue.toLowerCase();
        if (typeof bValue === 'string') bValue = bValue.toLowerCase();

        if (aValue < bValue) return direction === 'asc' ? -1 : 1;
        if (aValue > bValue) return direction === 'asc' ? 1 : -1;
        return 0;
    });
}
