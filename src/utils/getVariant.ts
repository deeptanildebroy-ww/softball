// Variant helper
export const getVariant = (type: string) => {
    if (type === 'DP') return 'blue';
    if (type === 'FLEX') return 'orange';
    if (type === 'BENCH') return 'grey';
    return 'white';
}