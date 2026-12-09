import { TextInput, Flex, Button, Card, Text } from '@tremor/react';
import { SearchIcon } from "@heroicons/react/solid";
import { useState } from 'react';
import { useGameSearch } from '../../hooks/useGameSearch';
import { useDebounce } from '../../hooks/useDebounce';
import { fetchGameSearch } from '../../services/search';
import { GameSearchResponse } from '../../new_types';

interface Props {
    onSearch: (gameId: string) => void;
}

export function SearchBar({ onSearch }: Props) {
    const [showResults, setShowResults] = useState<boolean>(false);
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const debouncedSearchQuery = useDebounce(searchQuery, 350);

    // No lanzamos búsqueda de autocompletado si ya hay un juego seleccionado para ese texto
    const queryToSearch = selectedId ? '' : debouncedSearchQuery;
    const { dataSearch, isErrorSearch, isLoadingSearch } = useGameSearch(queryToSearch);

    async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setShowResults(false);

        if (selectedId) {
            onSearch(selectedId);
            return;
        }

        const trimmed = searchQuery.trim();
        if (!trimmed) return;

        // Si ya tenemos resultados en caché del debounce, usamos el primero
        if (dataSearch && dataSearch.length > 0) {
            const firstMatch = dataSearch[0];
            setSearchQuery(firstMatch.title);
            setSelectedId(firstMatch.id);
            onSearch(firstMatch.id);
            return;
        }

        // Si pulsó Search muy rápido antes del debounce, resolvemos el ID primero
        try {
            const results = await fetchGameSearch(trimmed);
            if (results && results.length > 0) {
                const firstMatch = results[0];
                setSearchQuery(firstMatch.title);
                setSelectedId(firstMatch.id);
                onSearch(firstMatch.id);
            }
        } catch (error) {
            console.error('No se pudo resolver el juego:', error);
        }
    }

    function handleInputChange(event: React.ChangeEvent<HTMLInputElement>) {
        const newQuery = event.target.value;
        setSelectedId(null);
        setShowResults(newQuery.trim().length > 0);
        setSearchQuery(newQuery);
    }

    function handleSelectItem(item: GameSearchResponse) {
        setSearchQuery(item.title);
        setSelectedId(item.id);
        setShowResults(false);
        onSearch(item.id);
    }

    return (
        <nav className='mt-5 mb-12'>
            <form onSubmit={handleSearch}>
                <Flex>
                    <TextInput
                        name="query"
                        icon={SearchIcon}
                        placeholder="Search..."
                        onChange={handleInputChange}
                        value={searchQuery}
                    />
                    <Button type="submit" className='ml-2' color='slate'>
                        Search
                    </Button>
                </Flex>
            </form>

            {showResults && !isLoadingSearch && !isErrorSearch && dataSearch && dataSearch.length > 0 && (
                <div className="results-box absolute z-10 mt-2 content">
                    <Card className="mx-auto mb-7">
                        {dataSearch.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => handleSelectItem(item)}
                            >
                                <Text className='text-result p-2 cursor-pointer'>
                                    {item.title}
                                </Text>
                            </div>
                        ))}
                    </Card>
                </div>
            )}
        </nav>
    );
}