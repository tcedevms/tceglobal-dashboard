import { NextRequest, NextResponse } from 'next/server';

// Configuration des URLs via variables d'environnement
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || '';

export async function GET(request: NextRequest) {
    try {
        // Récupérer les headers d'authentification
        const authHeader = request.headers.get('authorization');
        const csrfToken = request.headers.get('x-csrf-token');

        if (!authHeader) {
            return NextResponse.json({ error: 'Authorization header required' }, { status: 401 });
        }

        // URL ODK Central via le proxy
        const odkUrl = `${APP_URL}/odk/projects/1/forms/QUESTIONNAIRE%20D'IDENTIFICATION%20DES%20VICTIMES%20%20AU%20GRAND%20KASAI.svc/Submissions?$top=0&$skip=0&$count=true&$wkt=true&$orderby=__system%2FsubmissionDate+desc`;

        const headers: HeadersInit = {
            'Authorization': authHeader,
            'Accept': 'application/json',
        };

        if (csrfToken) {
            headers['X-CSRF-Token'] = csrfToken;
        }

        const response = await fetch(odkUrl, {
            method: 'GET',
            headers,
        });

        if (!response.ok) {
            console.log('ODK Proxy error:', response.status);
            return NextResponse.json({ '@odata.count': 0 }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (error) {
        console.log('ODK Proxy error:', error);
        return NextResponse.json({ '@odata.count': 0 }, { status: 500 });
    }
}
