import { useState, useEffect } from 'react';

interface BudgetData {
    id: number;
    config_id: number;
    data: any;
    synced_at: string;
}

export function useBudgetData(configId?: number) {
    const [budgetData, setBudgetData] = useState<BudgetData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchBudgetData = async () => {
        try {
            setLoading(true);
            const url = configId
                ? `http://localhost:3000/api/google-sheets/budget-data?configId=${configId}`
                : 'http://localhost:3000/api/google-sheets/budget-data';

            const response = await fetch(url);
            if (!response.ok) {
                throw new Error('Failed to fetch budget data');
            }
            const data = await response.json();
            setBudgetData(data);
            setError(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBudgetData();
    }, [configId]);

    return {
        budgetData,
        loading,
        error,
        refetch: fetchBudgetData,
    };
}
