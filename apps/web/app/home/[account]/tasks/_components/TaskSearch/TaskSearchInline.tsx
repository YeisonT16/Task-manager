'use client'

import { Input } from '@kit/ui/input'
import { Button } from '@kit/ui/button';
import { Trans } from '@kit/ui/trans';


interface searchTaskInlineProps {
    query: string;
    onQueryChange: (value: string) => void;
    onClean?: () => void;
    placeholder?: string;
    loading: boolean;
}


export function TaskSearchInline({ 
    query, 
    onClean,
    onQueryChange,
    loading,
    placeholder = 'Search Tasks..'
    
}: searchTaskInlineProps) {
    

    return (
        <>
        <div role='search' className='w-full'>
            <Input
                type='search'
                value={query}
                className={'w-full lg:w-[18rem]'}
                placeholder={placeholder}
                onChange={(e) => onQueryChange(e.target.value)}
                aria-label='Search tasks'
            />
            {
                (query?.length ?? 0) > 0 ? (
                    <Button
                        type='button'
                        onClick={() => {onClean?.(); onQueryChange('');}}
                        className='ml-2'
                    >
                        <Trans i18nKey={"tasks:clean"} defaults={"Clean"}/>
                    </Button>
                ) : null
            }
        </div>
        <div>
            {
                (loading) ? (
                    <p>cargando...</p>
                ) : null
            }
        </div>
        </>
    )
}