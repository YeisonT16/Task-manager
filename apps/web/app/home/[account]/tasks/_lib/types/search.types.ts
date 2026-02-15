export type Mode = 'includes' | 'startsWith' | 'equals'

export type FilterOptions = {
    minLength?: number;
    mode?: Mode;
    caseInsensitive?: boolean;
    accentInsensitive?: boolean;
}