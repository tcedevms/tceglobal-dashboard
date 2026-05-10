import { useState, useEffect } from 'react';

function normalizeRoleName(value: unknown): string {
    if (typeof value !== 'string') return '';
    return value
        .toUpperCase()
        .normalize('NFKD')
        .replace(/[^A-Z0-9]+/g, '');
}

function normalizeModuleName(value: unknown): string {
    return normalizeRoleName(value);
}

function extractRoleNamesFromAuth(authPayload: any): string[] {
    const autorisations = Array.isArray(authPayload?.autorisation)
        ? authPayload.autorisation
        : [];

    const roleNames: string[] = [];
    for (const a of autorisations) {
        const role = a?.role;
        const candidates: unknown[] = [
            role,
            role?.role,
            role?.name,
            role?.roleName,
            role?.libelle,
            role?.label,
            role?.intitule,
            role?.designation,
        ];

        for (const c of candidates) {
            const normalized = normalizeRoleName(c);
            if (normalized) roleNames.push(normalized);
        }
    }

    return roleNames;
}

function extractRoleNamesFromAuthForModule(authPayload: any, moduleName: string): string[] {
    const wanted = normalizeModuleName(moduleName);
    const autorisations = Array.isArray(authPayload?.autorisation)
        ? authPayload.autorisation
        : [];

    const filtered = autorisations.filter((a: any) => {
        const actual = normalizeModuleName(a?.module?.module ?? a?.module?.name ?? a?.module);
        return Boolean(wanted && actual && actual === wanted);
    });
    return extractRoleNamesFromAuth({ autorisation: filtered });
}

export function useHasAnyRoleGlobal(roleNames: string[]): boolean {
    const [hasRole, setHasRole] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        try {
            const authRaw = localStorage.getItem('auth');
            const authPayload = authRaw ? JSON.parse(authRaw) : null;
            const existingRoleNames = extractRoleNamesFromAuth(authPayload);
            const expected = roleNames.map(normalizeRoleName).filter(Boolean);
            setHasRole(expected.some((r) => existingRoleNames.includes(r)));
        } catch {
            setHasRole(false);
        }
    }, [roleNames]);

    return hasRole;
}

export function useHasAnyRoleForModule(moduleName: string, roleNames: string[]): boolean {
    const [hasRole, setHasRole] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        try {
            const authRaw = localStorage.getItem('auth');
            const authPayload = authRaw ? JSON.parse(authRaw) : null;
            const existingRoleNames = extractRoleNamesFromAuthForModule(authPayload, moduleName);
            const expected = roleNames.map(normalizeRoleName).filter(Boolean);
            setHasRole(expected.some((r) => existingRoleNames.includes(r)));
        } catch {
            setHasRole(false);
        }
    }, [moduleName, roleNames]);

    return hasRole;
}

// Backward compatible alias (global scope)
export function useHasAnyRole(roleNames: string[]): boolean {
    return useHasAnyRoleGlobal(roleNames);
}

function normalizeDepartmentKey(value: unknown): string {
    if (typeof value !== 'string') return '';
    return value
        .toUpperCase()
        .normalize('NFKD')
        .replace(/[^A-Z0-9]+/g, '');
}

function extractDirectionNameFromUser(userPayload: any): string {
    const direction =
        typeof userPayload?.direction === 'string'
            ? userPayload.direction
            : userPayload?.direction?.direction || userPayload?.direction?.name || '';
    return typeof direction === 'string' ? direction : '';
}

function extractDirectionCodeFromUser(userPayload: any): string {
    const code =
        typeof userPayload?.direction?.code === 'string'
            ? userPayload.direction.code
            : '';
    return typeof code === 'string' ? code : '';
}

function extractGradeNameFromUser(userPayload: any): string {
    const grade =
        typeof userPayload?.grade === 'string'
            ? userPayload.grade
            : userPayload?.grade?.grade || userPayload?.grade?.name || '';
    return typeof grade === 'string' ? grade : '';
}

function buildAllowedDepartmentSet(values: string[]): Set<string> {
    return new Set(values.map(normalizeDepartmentKey).filter(Boolean));
}

function getDirectorDepartmentScope(directionName: string): Set<string> | null {
    const key = normalizeDepartmentKey(directionName);
    if (!key) return null;

    // finance
    if (key.includes('FINANCE') || key.includes('FINANCIER')) {
        return buildAllowedDepartmentSet([
            'DIRECTION FINANCIÈRE',
            'DIRECTION FINANCIERE',
            'DIRECTION FINANCE',
            'FINANCE',
            'FI',
            'FINANCE / CIAVAR',
            'FINANCE CIAVAR',
            'CIAVAR',
            'CAPEX',
        ]);
    }

    // etudes
    if (key.includes('ETUDE')) {
        return buildAllowedDepartmentSet([
            'ETUDES ECO SYSTEME',
            'ETUDE',
            'ETUDES',
        ]);
    }

    // communication
    if (key.includes('COMMUNICATION')) {
        return buildAllowedDepartmentSet(['COMMUNICATION', 'GENOCOST']);
    }

    // administration
    if (key.includes('ADMIN')) {
        return buildAllowedDepartmentSet(['SERVICES GENERAUX & ADM', 'SERVICES GENERAUX ADM']);
    }

    // audit
    if (key.includes('AUDIT')) {
        return buildAllowedDepartmentSet(['AUDIT INTERNE']);
    }

    // reparation
    if (key.includes('REPARATION')) {
        return buildAllowedDepartmentSet(['REPARATION']);
    }

    // RH & Juridique
    if (key.includes('JURIDIQUE') || key.includes('RESSOURCE') || key.includes('RH')) {
        return buildAllowedDepartmentSet([
            'JURIDIQUE',
            'SECURITE',
            'RESSOURCES HUMAINES',
            'RESSOURCE HUMAINE',
            'RH',
        ]);
    }

    return null;
}

export function useBudgetAllowedDepartments(): Set<string> | null | undefined {
    const [allowed, setAllowed] = useState<Set<string> | null | undefined>(undefined);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        try {
            const authRaw = localStorage.getItem('auth');
            const authPayload = authRaw ? JSON.parse(authRaw) : null;
            const roleNames = extractRoleNamesFromAuthForModule(authPayload, 'DASHBOARD');

            const hasFullAccess =
                roleNames.includes(normalizeRoleName('RESPONSABLE SUIVI')) ||
                roleNames.includes(normalizeRoleName('CONSEILLER-DG'));
            if (hasFullAccess) {
                setAllowed(null);
                return;
            }

            const isDgaOp = roleNames.includes(normalizeRoleName('DGA-OP'));
            if (isDgaOp) {
                setAllowed(
                    buildAllowedDepartmentSet([
                        'ETUDES',
                        'ETUDES ECO SYSTEME',
                        'ETUDESECO SYSTEME',
                        'ACCES A LA JUSTICE',
                        'REPARATION',
                    ]),
                );
                return;
            }

            // Grade MUST come from `usr` (not usrI)
            const usrRaw = localStorage.getItem('usr');
            const usrPayload = usrRaw ? JSON.parse(usrRaw) : null;
            const usrIRaw = localStorage.getItem('usrI');
            const usrIPayload = usrIRaw ? JSON.parse(usrIRaw) : null;

            const gradeName = extractGradeNameFromUser(usrPayload);
            const isDirectorGrade = normalizeRoleName(gradeName) === normalizeRoleName('DIRECTEUR');
            const isDirectorRole = roleNames.includes(normalizeRoleName('DIRECTEUR'));

            if (isDirectorRole && isDirectorGrade) {
                // Prefer direction from `usr`, fallback to `usrI` if missing
                const directionName = extractDirectionNameFromUser(usrPayload) || extractDirectionNameFromUser(usrIPayload);
                const directionCode = extractDirectionCodeFromUser(usrPayload) || extractDirectionCodeFromUser(usrIPayload);
                const scope = getDirectorDepartmentScope(directionName);
                if (scope) {
                    setAllowed(scope);
                } else {
                    // fallback: at least restrict to the director's own direction
                    setAllowed(buildAllowedDepartmentSet([directionName, directionCode]));
                }
                return;
            }

            setAllowed(new Set());
        } catch {
            setAllowed(new Set());
        }
    }, []);

    return allowed;
}



export function useControlAccessModuleAndPrivilege(): boolean {


    return true;
}

