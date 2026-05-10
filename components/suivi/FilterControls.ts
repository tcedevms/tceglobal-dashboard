"use client";
import React from 'react'
import { useSearchParams } from 'next/navigation';

export default function FilterControls({ fetchData }: { fetchData: (directionParam: string | null) => void }) {
    const searchParams = useSearchParams();
    const directionParam = searchParams.get('direction');

    // On déclenche la fonction passée en prop dès que la page charge
    React.useEffect(() => {
        fetchData(directionParam);
    }, [directionParam, fetchData]);

    return null; // Ce composant est uniquement pour la logique, rien à rendre.
}
