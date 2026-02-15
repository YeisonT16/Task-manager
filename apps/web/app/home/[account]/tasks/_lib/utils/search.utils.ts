import { FilterOptions } from "../types/search.types"

export const filterByQuery = <T>(
    items: T[],
    query: string,
    pickers: Array<(item: T) => unknown>,  
    options: FilterOptions = {}
):T[] => {
    const {
        minLength = 1,
        mode = 'includes',
        caseInsensitive = true,
        accentInsensitive = true,
    } = options


    const normalize = (value: unknown): string => {
        let s = (value ?? '').toString();
        if (caseInsensitive) s = s.toLowerCase();
        if (accentInsensitive) {
            s = s.normalize('NFD').replace(/\p{Diacritic}/gu, '')
        }

        return s
    };


    const q = normalize(query.trim());
    if (q.length < minLength) return items.slice()

    const matches = (val:unknown): boolean => {
        const text = normalize(val);
        if (!text) return false;
        switch (mode) {
            case 'startsWith': 
                return text.startsWith(q);
            case 'equals':
                return text === q;
            default:
                return text.includes(q);
        }
    };

    return items.filter(item => pickers.some(p => matches(p(item))))
}