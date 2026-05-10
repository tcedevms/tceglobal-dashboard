import { useState, useEffect } from 'react';

interface GoogleSheetConfig {
    id: number;
    name: string;
    sheet_url: string;
    worksheet_name: string;
    is_active: boolean;
    last_sync_at: string | null;
    created_at: string;
}

export function useGoogleSheetConfig() {
    const [configs, setConfigs] = useState<GoogleSheetConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchConfigs = async () => {
        try {
            setLoading(true);
            const response = await fetch('http://localhost:3000/api/google-sheets/config');
            if (!response.ok) {
                throw new Error('Failed to fetch configurations');
            }
            const data = await response.json();
            setConfigs(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const createConfig = async (configData: Partial<GoogleSheetConfig>) => {
        try {
            const response = await fetch('http://localhost:3000/api/google-sheets/config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(configData),
            });
            if (!response.ok) {
                throw new Error('Failed to create configuration');
            }
            await fetchConfigs();
            return true;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            return false;
        }
    };

    const updateConfig = async (id: number, configData: Partial<GoogleSheetConfig>) => {
        try {
            const response = await fetch(`http://localhost:3000/api/google-sheets/config/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(configData),
            });
            if (!response.ok) {
                throw new Error('Failed to update configuration');
            }
            await fetchConfigs();
            return true;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            return false;
        }
    };

    const deleteConfig = async (id: number) => {
        try {
            const response = await fetch(`http://localhost:3000/api/google-sheets/config/${id}`, {
                method: 'DELETE',
            });
            if (!response.ok) {
                throw new Error('Failed to delete configuration');
            }
            await fetchConfigs();
            return true;
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
            return false;
        }
    };

    useEffect(() => {
        fetchConfigs();
    }, []);

    return {
        configs,
        loading,
        error,
        fetchConfigs,
        createConfig,
        updateConfig,
        deleteConfig,
    };
}
