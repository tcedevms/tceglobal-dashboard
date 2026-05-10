import { getCookie } from 'cookies-next';
import { GetAnnualBudgetParams, GetMonthlyDepartmentDataParams ,GetTransactionParams,CreateGoogleSheetConfigPayload,GoogleSheetConfig} from "./types";

// Configuration des URLs via variables d'environnement
const API_MAIN_URL = process.env.NEXT_PUBLIC_API_MAIN_URL || '';
const API_MAIN_PORT = process.env.NEXT_PUBLIC_API_MAIN_PORT || '';
const API_SUIVI_URL = process.env.NEXT_PUBLIC_API_SUIVI_URL || '';
const API_SUIVI_PORT = process.env.NEXT_PUBLIC_API_SUIVI_PORT || '';
const API_POWERVIZ_URL = process.env.NEXT_PUBLIC_API_POWERVIZ_URL || '';
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || '';

// URLs de test (IP locale) - configurées via variables d'environnement
const TEST_API_MAIN_URL = process.env.NEXT_PUBLIC_TEST_API_MAIN_URL || '';
const TEST_API_SUIVI_URL = process.env.NEXT_PUBLIC_TEST_API_SUIVI_URL || '';

// Fonction utilitaire pour construire l'URL de l'API principale (port 5521)
const getMainApiUrl = (path: string): string => {
    const port = API_MAIN_PORT ? `:${API_MAIN_PORT}` : '';
    return `${API_MAIN_URL}${port}${path}`;
};

// Fonction utilitaire pour construire l'URL de l'API suivi (port 5525)
const getSuiviApiUrl = (path: string): string => {

    return `${API_SUIVI_URL}${path}`;
};

// Fonction utilitaire pour construire l'URL de l'API suivi avec gestion de l'année (2024 = test)
const getSuiviApiUrlWithYear = (path: string): string => {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    if (selectedYear === '2024') {
        return `${TEST_API_SUIVI_URL}${path}`;
    }
    const port = API_SUIVI_PORT ? `:${API_SUIVI_PORT}` : '';
    return  `${API_SUIVI_URL}${port}${path}`;
};

// Fonction utilitaire pour construire l'URL de l'API principale avec gestion de l'année (2024 = test)
const getMainApiUrlWithYear = (path: string): string => {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    if (selectedYear === '2024') {
        return `${TEST_API_MAIN_URL}${path}`;
    }
    const port = API_MAIN_PORT ? `:${API_MAIN_PORT}` : '';
    return `${API_MAIN_URL}${port}${path}`;
};

export const redirectToLogin = () => {
    if (typeof window === "undefined") return;

    try {
        localStorage.removeItem("tkn");
        localStorage.removeItem("usr");
        localStorage.removeItem("userGrantedData");
    } catch (e) {
        console.log("Failed to clear auth storage:", e);
    }

    window.location.href = `${APP_URL}/login`;
};

async function Getter(url: any) {
    const headers: HeadersInit = {
        accept: "application/json",
        "Cache-Control": "no-cache",
        // "Pragma": "no-cache",
        // "Expires": "0",
    };

    let tkn: string | null = null;
    if (typeof window !== "undefined") {
        tkn = localStorage.getItem("tkn");
    } else {
        const cookieTkn = getCookie("tkn");
        tkn = (typeof cookieTkn === "string" ? cookieTkn : cookieTkn?.toString()) || null;
    }

    if (tkn) {
        headers["Authorization"] = `Bearer ${tkn}`;
    }

    try {
        const options: RequestInit = {
            method: "GET",
            headers,
            next: {
                revalidate: 60,
            },
        };
        const response = await fetch(url.toString(), options);
        if (!response.ok) {
            if (response.status === 401) {
                redirectToLogin();
                return { error: 401, message: "Unauthorized" };
            }
            if (response.status === 429) {
                console.log("Erreur 429: Trop de requêtes envoyées à l'API.");
                return { error: 429, message: "Trop de requêtes. Veuillez patienter et réessayer." };
            }
            return { error: response.status, message: `API call failed avec erreur status ${response.status}` };
        }
        const data = await response.json();
        return data;
    } catch (error: any) {
        console.log('Error fetching data:', error);
        return { error: true, message: error?.message || "Erreur inconnue" };
    }
}

async function Poster<T>(url: URL, body: T) {
    const headers: HeadersInit = {
        accept: "application/json",
        "Content-Type": "application/json"
    };

    let tkn: string | null = null;
    if (typeof window !== "undefined") {
        tkn = localStorage.getItem("tkn");
    } else {
        const cookieTkn = getCookie("tkn");
        tkn = (typeof cookieTkn === "string" ? cookieTkn : cookieTkn?.toString()) || null;
    }

    if (tkn) {
        headers["Authorization"] = `Bearer ${tkn}`;
    }

    try {
        const options: RequestInit = {
            method: "POST",
            headers,
            body: JSON.stringify(body),
        };
        const response = await fetch(url.toString(), options);
        return response;
    } catch (error) {
        console.log('Error posting data:', error);
        throw error;
    }
}

async function Patcher<T>(url: URL, body: T) {
    const headers: HeadersInit = {
        accept: "application/json",
        "Content-Type": "application/json"
    };

    let tkn: string | null = null;
    if (typeof window !== "undefined") {
        tkn = localStorage.getItem("tkn");
    } else {
        const cookieTkn = getCookie("tkn");
        tkn = (typeof cookieTkn === "string" ? cookieTkn : cookieTkn?.toString()) || null;
    }

    if (tkn) {
        headers["Authorization"] = `Bearer ${tkn}`;
    }

    try {
        const options: RequestInit = {
            method: "PATCH",
            headers,
            body: JSON.stringify(body),
        };
        const response = await fetch(url.toString(), options);
        return response;
    } catch (error) {
        console.log('Error patching data:', error);
        throw error;
    }
}

async function Deleter(url: URL) {
    const headers: HeadersInit = {
        accept: "application/json",
    };

    let tkn: string | null = null;
    if (typeof window !== "undefined") {
        tkn = localStorage.getItem("tkn");
    } else {
        const cookieTkn = getCookie("tkn");
        tkn = (typeof cookieTkn === "string" ? cookieTkn : cookieTkn?.toString()) || null;
    }

    if (tkn) {
        headers["Authorization"] = `Bearer ${tkn}`;
    }

    try {
        const options: RequestInit = {
            method: "DELETE",
            headers,
        };
        const response = await fetch(url.toString(), options);
        if (!response.ok) {
            throw new Error(`Failed to delete resource. Status code: ${response.status}`);
        }
        return response;
    } catch (error) {
        console.log("Error deleting data:", error);
        throw error;
    }
}
async function Puter<T>(url: URL, body: T) {
    const headers: HeadersInit = {
        accept: "application/json",
        "Content-Type": "application/json"
    };

    let tkn: string | null = null;
    if (typeof window !== "undefined") {
        tkn = localStorage.getItem("tkn");
    } else {
        const cookieTkn = getCookie("tkn");
        tkn = (typeof cookieTkn === "string" ? cookieTkn : cookieTkn?.toString()) || null;
    }

    if (tkn) {
        headers["Authorization"] = `Bearer ${tkn}`;
    }

    try {
        const options: RequestInit = {
            method: "PUT", // ✅ PUT instead of POST/PATCH
            headers,
            body: JSON.stringify(body),
        };

        const response = await fetch(url.toString(), options);
        return response;
    } catch (error) {
        console.log('Error putting data:', error);
        throw error;
    }
}
export async function deleteActivity(activityId: any) {
    const url = new URL(getSuiviApiUrlWithYear(`/activity/${activityId}`));
    try {
        const response = await Deleter(url);
        return response;
    } catch (error) {
        console.log("Error deleting activity:", error);
    }
}

export async function deleteSubActivity(id: any) {
    const url: any = getSuiviApiUrlWithYear(`/sous-activity/${id}/`)
    try {
        const response = await Deleter(url);
        return response;
    } catch (error) {
        console.log("Error deleting subActivity:", error);
    }
}


export async function createActivity(payload: any) {
    const url = new URL(getSuiviApiUrlWithYear('/activity'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving activity:', e);
    }
}

export async function createAnnotation(payload: any) {
    const url = new URL(getSuiviApiUrlWithYear('/annotation-activity'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving activity:', e);
    }
}

export async function createLivrable(payload: any) {
    const url = new URL(getSuiviApiUrlWithYear('/livrable'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving livrable:', e);
    }
}

export async function createProlongation(payload: any) {
    const url = new URL(getSuiviApiUrlWithYear('/demande-prolongation'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving demande prolongation:', e);
    }
}

export async function createSubActivity(payload: any) {
    const url = new URL(getSuiviApiUrlWithYear('/sous-activity'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving sous activity:', e);
    }
}

export async function createTransaction(payload: any) {
    const url = new URL(getMainApiUrl('/compte-transactions/bulk'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error creating transaction:', e);
    }
}

export async function createCaisseTransactions(payload: any) {
    const url = new URL(getMainApiUrl('/caisses'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error creating transaction:', e);
    }
}

export async function getCaisseSolde() {
    const fetchUrl = getMainApiUrl('/caisses');
    const data = await Getter(fetchUrl);
    return data?.data;
}

export async function getDirections() {
    const fetchUrl = getMainApiUrl('/config/direction');
    const data = await Getter(fetchUrl);
    return data?.data;
}


export async function getBankSoldes() {
    const fetchUrl = getMainApiUrl('/compte-transactions');
    const data = await Getter(fetchUrl);
    return data;
}
export async function getTotalSolde() {
    const fetchUrl = getMainApiUrl('/compte-transactions/stat/total-solde');
    const data = await Getter(fetchUrl);
    return data;
}

export async function getTotalSoldeBytype() {
    const fetchUrl = getMainApiUrl('/compte-transactions/total-solde/by-type-compte');
    const data = await Getter(fetchUrl);
    return data;
}


export async function getDivisions() {
    const fetchUrl = getMainApiUrl('/division');
    const data = await Getter(fetchUrl);
    return data;
}

export async function getDrafts(queryParam: string) {
    const fetchUrl = getSuiviApiUrl(`/activity/etat/${queryParam}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getActivitiesByDirection(queryParams: Record<string, string | number>) {
    let fetchUrl = getSuiviApiUrlWithYear('/activity/direction?');
    const params = new URLSearchParams();
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    params.append('annee', selectedYear);
    for (const [key, value] of Object.entries(queryParams)) {
        if (value !== undefined && value !== null) {
            params.append(key, value.toString());
        }
    }
    fetchUrl += params.toString();
    const data = await Getter(fetchUrl);
    return data;
}

export async function getActivities() {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    const fetchUrl = getSuiviApiUrlWithYear(`/activity/?annee=${selectedYear}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getAndFilterActivities(queryParam: string) {
    const fetchUrl = getSuiviApiUrlWithYear(`/activity/${queryParam}&etat=Validé`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getBudget() {
    const fetchUrl = getMainApiUrl('/transactions/total/consomme/annuel/2025');
    const data = await Getter(fetchUrl);
    return data;
}

export async function getActivityStatus() {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    const fetchUrl = getSuiviApiUrlWithYear(`/activity/statut/dashboard?annee=${selectedYear}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getVictimsVg() {
    const fetchUrl = `${API_POWERVIZ_URL}/victimes/total/VG`;
    const data = await Getter(fetchUrl);
    return data;
}

export async function getVictimsMenage() {
    const fetchUrl = `${API_POWERVIZ_URL}/victimes/total/VC`;
    const data = await Getter(fetchUrl);
    return data;
}

export async function getVictimsUrgMed() {
    const fetchUrl = `${API_POWERVIZ_URL}/victimes/total/VUM`;
    const data = await Getter(fetchUrl);
    return data;
}

export async function getVictimsDecJustice() {
    const fetchUrl = `${API_POWERVIZ_URL}/victimes/total/VJ`;
    const data = await Getter(fetchUrl);
    return data;
}

// Récupérer le token et csrf pour ODK Central
export async function getCentralOdkToken() {
    try {
        // Récupérer le token d'authentification depuis localStorage
        let tkn: string | null = null;
        if (typeof window !== "undefined") {
            tkn = localStorage.getItem("tkn");
        }

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (tkn) {
            headers['Authorization'] = `Bearer ${tkn}`;
        }

        const response = await fetch(getMainApiUrl('/auth/central-odk-token'), {
            method: 'POST',
            headers,
        });
        if (!response.ok) {
            console.log('Erreur lors de la récupération du token ODK Central:', response.status);
            return null;
        }
        const data = await response.json();
        return data; // { token, csrf }
    } catch (error) {
        console.log('Erreur getCentralOdkToken:', error);
        return null;
    }
}

// Récupérer les données des victimes Grand Kasaï depuis ODK Central
export async function getVictimesGrandKasai() {
    try {
        // Étape 1: Récupérer le token et csrf
        const authData = await getCentralOdkToken();
        if (!authData || !authData.token) {
            console.log('Token ODK Central non disponible');
            return {
                count: 0,
                urgencesMedicales: 0,
                decisionsJustice: 0,
                menagesCollectifs: 0
            };
        }

        // Étape 2: Récupérer le count des victimes via l'API Route Next.js (évite CORS)
        const response = await fetch('/api/odk-proxy', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authData.token}`,
                'X-CSRF-Token': authData.csrf || '',
                'Accept': 'application/json',
            },
        });

        if (!response.ok) {
            console.log('Erreur lors de la récupération des victimes Grand Kasaï:', response.status);
            return {
                count: 0,
                urgencesMedicales: 0,
                decisionsJustice: 0,
                menagesCollectifs: 0
            };
        }

        const data = await response.json();
        const totalCount = data['@odata.count'] || 0;

        // Valeurs détaillées du Grand Kasaï
        return {
            count: totalCount,
            urgencesMedicales: 659,
            decisionsJustice: 1757,
            menagesCollectifs: 142451
        };
    } catch (error) {
        console.log('Erreur getVictimesGrandKasai:', error);
        return {
            count: 0,
            urgencesMedicales: 0,
            decisionsJustice: 0,
            menagesCollectifs: 0
        };
    }
}

export async function getTdrInfos() {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    const fetchUrl = getMainApiUrl(`/tdr/dashboard/360?annee=${selectedYear}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getFeds() {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    const fetchUrl = getMainApiUrl(`/form/dashboard/360?annee=${selectedYear}`);
    const data = await Getter(fetchUrl);
    return data;
}


export async function getFedDashboard() {
    const fetchUrl = getMainApiUrl('/form/dashboard/360');
    const data = await Getter(fetchUrl);
    return data;
}

export async function getDraftDetails(id: number) {
    const fetchUrl = getSuiviApiUrlWithYear(`/activity/${id}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getLivrables() {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    const fetchUrl = getSuiviApiUrlWithYear(`/livrable/?annee=${selectedYear}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getProlongations() {
    const fetchUrl = getSuiviApiUrlWithYear('/demande-prolongation');
    const data = await Getter(fetchUrl);
    return data;
}

export async function getLivrablesStats() {
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    const fetchUrl = getSuiviApiUrlWithYear(`/livrable/dashboard?annee=${selectedYear}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getTransactions() {
    const fetchUrl = getMainApiUrl('/fed-orientation/transaction/groupBy');
    const data = await Getter(fetchUrl);
    return data;
}
export async function getCaisseTransaction() {
    const fetchUrl = getMainApiUrl('/caisses');
    const data = await Getter(fetchUrl);
    return data;
}
export async function getBanque() {
    const fetchUrl = getMainApiUrl('/banque');
    const data = await Getter(fetchUrl);
    return data;
}


export async function getFedDetails(id: any) {
    const fetchUrl = getMainApiUrl(`/form/${id}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getProgresionByDirection(dateDebut?: string, dateFin?: string) {
    let fetchUrl = getSuiviApiUrlWithYear('/activity/dashboard');
    const params = new URLSearchParams();
    const selectedYear = getCookie('selectedYear')?.toString() || '2026';
    params.append('annee', selectedYear);
    if (dateDebut) params.append('dateDebut', dateDebut);
    if (dateFin) params.append('dateFin', dateFin);
    if (params.toString()) fetchUrl += `?${params.toString()}`;
    const data = await Getter(fetchUrl);
    return data;
}

export async function getDirectionGenerale() {
    const fetchUrl = getMainApiUrl('/direction-generale');
    const data = await Getter(fetchUrl);
    console.log("direction generale data", data);
    return data;
}

export async function UnvalidateActivity(id: number) {
    const fetchUrl: any = getSuiviApiUrlWithYear(`/activity/${id}`);
    const body = {
        etat: "Validé"
    };
    const response = await Patcher(fetchUrl, body);
    return response;
}

export async function LivrableUpdate(livrableId: number, body: any) {
    const fetchUrl: any = getSuiviApiUrlWithYear(`/livrable/${livrableId}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}

export async function updateMarche(id: number, body: any) {
    const fetchUrl: any = getSuiviApiUrlWithYear(`/passation-marche/${id}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}


export async function ValidateActivity(id: number) {
    const fetchUrl: any = getSuiviApiUrlWithYear(`/activity/${id}`);
    const body = {
        etat: "retourné"
    };
    const response = await Patcher(fetchUrl, body);
    return response;
}


export async function validateLivrable(payload: any) {
    const url = new URL(getSuiviApiUrlWithYear('/user-livrable'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving activity:', e);
    }
}



export async function validateProlongation(payload: any) {
    const url = new URL(getSuiviApiUrlWithYear('/demande-user'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving activity:', e);
    }
}

export async function updateLivrable(id: number, body: any) {
    const fetchUrl: any = getSuiviApiUrlWithYear(`/livrable/${id}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}

export async function updateActivity(id: number, body: any) {
    const fetchUrl: any = getSuiviApiUrlWithYear(`/activity/${id}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}

export async function updateTransaction(id: number, body: any) {
    const fetchUrl: any = getMainApiUrl(`/fed-orientation/${id}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}


export async function updateFed(id: number, body: any) {
    const fetchUrl: any = getMainApiUrl(`/form/${id}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}

export async function updateSubActivity(id: number, activity: number, body: any) {
    const fetchUrl: any = getSuiviApiUrlWithYear(`/sous-activity/${id}/${activity}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}

export async function getFileLink(file: any) {
    const url = getMainApiUrl(`/minio/files/${file}`);
    const data = await Getter(url);
    return data.data;
}

export async function getUserInfos(username: any) {

    const url = getSuiviApiUrl(`/user/username/${username}`);
    const data = await Getter(url);
    return data;
}
export async function getConsommationBudgetGlobal(year: number) {
    const url = getMainApiUrl(`/transactions/total/details/consomme/direction/annuel/${year}`);
    const data = await Getter(url);
    return data;
}
export async function getConsommationBudgetGloballest(year: number) {
    const url = getMainApiUrl(`/form/reporting/finance?year=${year}`);
    const data = await Getter(url);
    return data;
}

export async function getConsommationTrimestre(year: number) {
    const url = getMainApiUrl(`/transactions/total/details/consomme/direction/trimestre/${year}`);
    const data = await Getter(url);
    return data;
}

export async function getDetailsDepense(year: any, direction: any) {
    const url = getMainApiUrl(`/centre-cout/filter/rubrique/centre?year=${year}&directionId=${direction}`);
    const data = await Getter(url);
    return data;
}
export async function getBudgetByMonth(year: any) {
    const url = getMainApiUrl(`/form/stat/courbeByYear?&year=${year}`);
    const data = await Getter(url);
    return data;
}

export async function getBudgetByPie(year: any, date: any) {
    const url = getMainApiUrl(`/form/statByDirection/sectorDiag?&startDate=2025-02-01&endDate=${date}&year=${year}`);
    const data = await Getter(url);
    return data;
}




export async function getLogs(table: any) {
    const url = getSuiviApiUrlWithYear(`/audit-log?table=${table}`);
    const data = await Getter(url);
    return data;
}
export async function getMarches(page: number = 1, limit: number = 10) {
    const url = getSuiviApiUrlWithYear(`/passation-marche?page=${page}&limit=${limit}`);
    const data = await Getter(url);
    return data; // retourne tout pour accéder à la pagination si besoin
}


export async function getAllMarches() {
    const url = getSuiviApiUrlWithYear('/passation-marche/all/marche');
    const data = await Getter(url);
    return data;
}

export async function sendNotificationByMail(payload: any) {
    const url = new URL(getMainApiUrlWithYear('/notification/send'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving activity:', e);
    }
}


export async function sendNotification360(payload: any) {
    const url = new URL(getMainApiUrl('/notification/send/with-template'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error saving activity:', e);
    }
}


export async function handleRefreshBudget() {
    const fetchUrl = getSuiviApiUrlWithYear('/activity/all/actualisation');
    const data = await Getter(fetchUrl);
    return data;
}


// ============ DECAISSEMENT ENDPOINTS ============

export async function getAuthorizedFeds(page: number = 1, limit: number = 20) {
    const fetchUrl = getMainApiUrl(`/details-form/autorised?page=${page}&limit=${limit}`);
    const data = await Getter(fetchUrl);
    return data;
}

export async function getPlanDecaissement() {
    const fetchUrl = getSuiviApiUrl('/disbursements');
    const data = await Getter(fetchUrl);
    return data;
}

export async function createPlanDecaissement(payload: any) {
    const url = new URL(getSuiviApiUrl('/disbursements/bulk'));
    try {
        const response = await Poster<any>(url, payload);
        return response;
    } catch (e) {
        console.log('Error creating plan decaissement:', e);
    }
}

export async function updatePlanDecaissement(id: number, body: any) {
    const fetchUrl: any = getSuiviApiUrl(`/disbursements/${id}`);
    const response = await Patcher(fetchUrl, body);
    return response;
}

export async function deletePlanDecaissement(id: number) {
    const url: any = getSuiviApiUrl(`/disbursements/${id}`);
    try {
        const response = await Deleter(url);
        return response;
    } catch (error) {
        console.log("Error deleting plan decaissement:", error);
    }
}

/// DASHBOARD ENDPOINT

export async function getDepartmentList() {
    const fetchUrl = getSuiviApiUrlWithYear('/department/departments');
    const data = await Getter(fetchUrl);
    return data;
}
export async function getCategoryList() {
    const fetchUrl = getSuiviApiUrlWithYear('/category');

    const data = await Getter(fetchUrl);
    return data;
}
export async function getCategoryWiseData(params: {
    categoryId?: string | number;
}) {
    const fetchUrl = getSuiviApiUrlWithYear(`/apex-input/category-budget?category_id=${params.categoryId}`);

    const data = await Getter(fetchUrl);
    return data;
}

export async function getannualBudget(params: GetAnnualBudgetParams) {
    const { page, pageSize, dept } = params;

    const queryParams: Record<string, string> = {
        page: page.toString(),
        pageSize: pageSize.toString(),
    };

    // add dept only when valid
    if (dept && dept !== "all") {
        queryParams.dept = dept;
    }

    const query = new URLSearchParams(queryParams).toString();

    const fetchUrl = getSuiviApiUrlWithYear(`/apex-input/annual-summary?${query}`)

    const data = await Getter(fetchUrl);
    return data;
}
export async function getannualBudgetGoogleSheet(params: GetAnnualBudgetParams) {
    const { page, pageSize, dept } = params;

    const queryParams: Record<string, string> = {
        page: page.toString(),
        pageSize: pageSize.toString(),
    };

    // add dept only when valid
    if (dept && dept !== "all") {
        queryParams.dept = dept;
    }

    const query = new URLSearchParams(queryParams).toString();

    const fetchUrl = getSuiviApiUrlWithYear(`/apex-input/annual-summary/budget?${query}`);

    const data = await Getter(fetchUrl);
    return data;
}
export async function getAnnualBudgetTotals() {
    const fetchUrl = getSuiviApiUrlWithYear(`/apex-input/annual-summary?page=1&pageSize=100`);

    const data = await Getter(fetchUrl);

    const departmentData = Array.isArray(data?.departmentData) ? data.departmentData : [];
    const totalBudget = departmentData.reduce((s: number, r: any) => s + Number(r.budget ?? 0), 0);
    const totalRealisation = departmentData.reduce((s: number, r: any) => s + Number(r.realisation ?? 0), 0);

    return {
        totalBudget,
        totalRealisation,
        difference: totalBudget - totalRealisation,
        percent: totalBudget > 0 ? Math.round((totalRealisation / totalBudget) * 100) : 0
    };
}


export async function getTransactionsByDepartment(
  params: GetTransactionParams
) {
  const { page, limit, activityId, month } = params;

  if (!activityId) {
    throw new Error("Activity ID is required");
  }

  const queryParams = new URLSearchParams({
    page: page.toString(),
    limit: limit.toString(),
  });


  if (month) {
    queryParams.append("month", month.toString());
  }

  const fetchUrl = getSuiviApiUrlWithYear(`/transactions/by-activity/${activityId}?${queryParams.toString()}`);

  return await Getter(fetchUrl);
}

export async function getMontlyDepartmentData({
  departmentCode,
  year,
  period,
  start,
  end,
}: GetMonthlyDepartmentDataParams) {
  const params = new URLSearchParams();

  // prefer start & end (new API behavior)
  if (start && end) {
    params.append("start", start);
    params.append("end", end);
  }

  // fallback / legacy support
  if (year) {
    params.append("year", year.toString());
  }

  //  send period ONLY if present
  if (period && period !== "") {
    params.append("period", period);
  }

  const fetchUrl = getSuiviApiUrlWithYear(`/apex-input/department/${departmentCode}/monthly?${params.toString()}`);

  const data = await Getter(fetchUrl);

  return data?.data;
}


export async function getMontlyCivarDeptData({
  departmentCode,
  start,
  end,
  period
}: GetMonthlyDepartmentDataParams) {
  if (!start || !end || !departmentCode) {
    throw new Error("start, end and departmentCode are required");
  }

  const params = new URLSearchParams({
    start,            
    end,
    period,
    code: departmentCode,
  });

  const fetchUrl = getSuiviApiUrlWithYear(
    `/apex-input/ciavar-ecosystem/details?${params.toString()}`
  );

  const data = await Getter(fetchUrl);
  return data?.data;
}

export async function getDashboardData() {
    const fetchUrl = getSuiviApiUrl('/dashboard');
    const data = await Getter(fetchUrl);
    return data;
}
export async function getAllHrBudget(departmentFilter?: string) {
    const fetchUrl = getSuiviApiUrlWithYear(`/apex-input/hr-salaries?department_code=${departmentFilter}`);

    const data = await Getter(fetchUrl);
    return data;
}

export async function getAnnualReportBudget(params: any) {
  const queryParams: Record<string, string> = {};

  // dynamically add all params
  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      value !== "all"
    ) {
      queryParams[key] = String(value);
    }
  });

  const query = new URLSearchParams(queryParams).toString();

  const fetchUrl = getSuiviApiUrlWithYear(
    `/apex-input/category-budget?${query}`
  );

  const data = await Getter(fetchUrl);
  return data;
}
export async function getFinancialReportPDF(params: any,body:any) {
  const queryParams: Record<string, string> = {};

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== "" &&
      value !== "all"
    ) {
      queryParams[key] = String(value);
    }
  });

  const query = new URLSearchParams(queryParams).toString();

  const url = new URL(
    getSuiviApiUrlWithYear(`/apex-input/category-budget/pdf?${query}`)
  );

  try {
    const response = await Poster(url, body);

    if (!response.ok) {
      throw new Error(`PDF request failed: ${response.status}`);
    }

    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = "rapport-financier.pdf";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(blobUrl);

  } catch (error) {
    console.error("PDF export failed:", error);
    throw error;
  }
}
// ============ END DECAISSEMENT ENDPOINTS ============

export const mapActivitiesToGanttData = (activities: any[]) => {
    const ganttData: any = [];

    activities.forEach((activity) => {
        const currentDate = new Date();
        const startDate = new Date(activity.dateDebut);
        const endDate = new Date(activity.dateFin);

        let taskClass = "activity-main"; // Classe CSS pour les activités principales

        // Logique pour déterminer le statut de l'activité
        if (activity.status === "Terminé") {
            taskClass += " task-completed";
        } else if (activity.status === "En cours") {
            taskClass += " task-ongoing";
        } else if (endDate < currentDate) {
            taskClass += " task-passed";
        } else if (startDate > currentDate) {
            taskClass += " task-future";
        } else {
            taskClass += " task-default";
        }

        ganttData.push({
            id: activity.id,
            text: activity.titre,
            start_date: activity.dateDebut,
            duration:
                Math.ceil(
                    (new Date(activity.dateFin).getTime() -
                        new Date(activity.dateDebut).getTime()) /
                    (1000 * 60 * 60 * 24)
                ) || 1,
            livrable: activity.livrable?.livrable || null,
            direction: activity.direction || null,
            task_class: taskClass, // Classe CSS pour la tâche principale
        });

        if (activity.subactivities) {
            activity.subactivities.forEach((sub, index) => {
                const subStartDate = new Date(sub.debut);
                const subEndDate = new Date(sub.fin);

                let subTaskClass = "activity-sub"; // Classe CSS pour les sous-activités

                // Logique pour déterminer le statut de la sous-activité
                if (sub.status === "Terminé") {
                    subTaskClass += " task-completed";
                } else if (sub.status === "En cours") {
                    subTaskClass += " task-ongoing";
                } else if (subEndDate < currentDate) {
                    subTaskClass += " task-passed";
                } else if (subStartDate > currentDate) {
                    subTaskClass += " task-future";
                } else {
                    subTaskClass += " task-default";
                }

                ganttData.push({
                    id: `${activity.id}-${index + 1}`,
                    text: sub.titre,
                    start_date: sub.debut,
                    duration:
                        Math.ceil(
                            (new Date(sub.fin).getTime() - new Date(sub.debut).getTime()) /
                            (1000 * 60 * 60 * 24)
                        ) || 1,
                    parent: activity.id,
                    livrable: sub.livrable?.livrable || null,
                    direction: sub.direction || null,
                    task_class: subTaskClass, // Classe CSS pour les sous-tâches
                });
            });
        }
    });

    return ganttData;
};


// Google Sheet Configuration

export async function getGoogleSheetConfigs() {
  const fetchUrl = getSuiviApiUrlWithYear(`/google-sheets/config`);

  const data = await Getter(fetchUrl);

  const configs = Array.isArray(data) ? data : [];
  return configs
}
export async function getGoogleSheetAnalytics(date:string) {
  const fetchUrl = getSuiviApiUrlWithYear(`/google-sheets/analytics?since${date}`);
  const data = await Getter(fetchUrl);

return data
}
export async function syncGoogleSheet() {

    const url = new URL(getSuiviApiUrlWithYear('/google-sheets/sync-all'));


  try {
    const response = await Poster(url, {}); 

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.log("Error syncing Google Sheets:", error);
    throw error;
  }
}

export async function syncGoogleSheetSingle(id:any) {

    const url = new URL(getSuiviApiUrlWithYear(`/google-sheets/sync-input/${id}`));
  try {
    const response = await Poster(url, {}); // send empty body

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.log("Error syncing Google Sheets:", error);
    throw error;
  }
}
export async function syncGoogleSheetIndividal(id:any) {

    const url = new URL(getSuiviApiUrlWithYear(`/google-sheets/sync/${id}`));
  try {
    const response = await Poster(url, {}); // send empty body

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.log("Error syncing Google Sheets:", error);
    throw error;
  }
}
export async function deleteGoogleSheetConfig(id: number) {

    const url = new URL(getSuiviApiUrlWithYear(`/google-sheets/config/${id}`));
  try {
    const response = await Deleter(url);

    if (!response.ok) {
      throw new Error(`Delete failed: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.log("Error deleting Google Sheet config:", error);
    throw error;
  }
}

export async function createGoogleSheetConfig(
  payload: CreateGoogleSheetConfigPayload
) {
  const url = new URL(
    getSuiviApiUrlWithYear(`/google-sheets/config`)
  );

  const response = await Poster(url, payload);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.message || "Failed to create config");
  }

  return await response.json();
}


export async function repairedTransaction(

) {
  const url = new URL(
    getSuiviApiUrlWithYear(`/google-sheets/repair-transactions-centre`)
  );

  const response = await Poster(url, {});

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.message || "Failed to create config");
  }

  return await response.json();
}
export async function getGoogleSheetConfigById(id: string) {
  const fetchUrl = getSuiviApiUrlWithYear(
    `/google-sheets/config/${id}`
  );

  const data = await Getter(fetchUrl);

  if (!data || data.error) {
    throw new Error("Failed to fetch Google Sheet config");
  }

  return data as GoogleSheetConfig;
}

export async function updateGoogleSheetConfig(
  id: string,
  payload: CreateGoogleSheetConfigPayload
) {
  const url: any = new URL(getSuiviApiUrlWithYear(
    `/google-sheets/config/${id}`
  ))

  const response = await Puter(url, payload);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.message || "Failed to update config");
  }

  return await response.json();
}