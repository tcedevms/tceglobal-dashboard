"use client";
import React, { useState } from 'react';
import { FiUpload, FiFile, FiDownload } from 'react-icons/fi';
import * as XLSX from 'xlsx';

interface SubActivity {
    titre: string;
    resultat?: string;
    province?: string;
    responsable?: string;
    debut?: string;
    fin?: string;
    indicateur?: string;
    budget?: number;
    livrable?: string;
    userId?: number;
    autreService?: string;
    typelivrable: string;
}

interface ActivityData {
    titre: string;
    description: string;
    province: string;
    livrable: string;
    responsable: string;
    dateDebut: string;
    dateFin: string;
    status: string;
    direction: string;
    userId: number;
    resultat: string;
    typelivrable: string;
    subactivities: SubActivity[];
    budget: any;
}

interface FileImporterProps {
    onDataImported: (data: Partial<ActivityData>) => void;
}

const FileImporter: React.FC<FileImporterProps> = ({ onDataImported }) => {
    const [fileName, setFileName] = useState<string>("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string>("");

    const parseExcelFile = (file: File) => {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                setIsProcessing(true);
                setError("");
                
                const data = e.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                
                // Lire la première feuille (Activité Principale)
                const mainSheet = workbook.Sheets[workbook.SheetNames[0]];
                const mainData: any = XLSX.utils.sheet_to_json(mainSheet, { header: 1 });
                
                // Parser l'activité principale
                const activityData: Partial<ActivityData> = {};
                
                // Format attendu: [Label, Valeur]
                mainData.forEach((row: any[]) => {
                    if (row.length >= 2) {
                        const label = String(row[0]).toLowerCase().trim();
                        const value = row[1];
                        
                        if (label.includes('titre')) activityData.titre = String(value);
                        if (label.includes('description')) activityData.description = String(value);
                        if (label.includes('direction')) activityData.direction = String(value);
                        if (label.includes('province')) activityData.province = String(value);
                        if (label.includes('livrable') && !label.includes('type')) activityData.livrable = String(value);
                        if (label.includes('type') && label.includes('livrable')) activityData.typelivrable = String(value);
                        if (label.includes('résultat') || label.includes('resultat')) activityData.resultat = String(value);
                        if (label.includes('budget')) activityData.budget = Number(value);
                    }
                });
                
                // Lire la deuxième feuille (Sous-activités) si elle existe
                const subActivities: SubActivity[] = [];
                if (workbook.SheetNames.length > 1) {
                    const subSheet = workbook.Sheets[workbook.SheetNames[1]];
                    const subData: any = XLSX.utils.sheet_to_json(subSheet);
                    
                    subData.forEach((row: any) => {
                        const subActivity: SubActivity = {
                            titre: row['Titre'] || row['titre'] || "",
                            resultat: row['Résultat'] || row['resultat'] || row['Resultat'] || "",
                            province: row['Province'] || row['province'] || "",
                            responsable: row['Responsable'] || row['responsable'] || row['Division responsable'] || "",
                            debut: row['Date début'] || row['debut'] || row['Date de début'] || "",
                            fin: row['Date fin'] || row['fin'] || row['Date de fin'] || "",
                            indicateur: row['Indicateur'] || row['indicateur'] || "",
                            budget: Number(row['Budget'] || row['budget'] || 0),
                            livrable: row['Livrable'] || row['livrable'] || "",
                            typelivrable: row['Type livrable'] || row['typelivrable'] || row['Type de livrable'] || "",
                            autreService: row['Autres services'] || row['autreService'] || "",
                            userId: 1
                        };
                        subActivities.push(subActivity);
                    });
                }
                
                activityData.subactivities = subActivities;
                
                onDataImported(activityData);
                setIsProcessing(false);
                setFileName(file.name);
                
            } catch (err) {
                console.error("Erreur lors du parsing:", err);
                setError("Erreur lors de la lecture du fichier. Vérifiez le format.");
                setIsProcessing(false);
            }
        };
        
        reader.onerror = () => {
            setError("Erreur lors de la lecture du fichier");
            setIsProcessing(false);
        };
        
        reader.readAsBinaryString(file);
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        
        const fileExtension = file.name.split('.').pop()?.toLowerCase();
        
        if (fileExtension === 'xlsx' || fileExtension === 'xls') {
            parseExcelFile(file);
        } else {
            setError("Format de fichier non supporté. Utilisez Excel (.xlsx ou .xls)");
        }
    };

    const downloadTemplate = () => {
        // Créer un template Excel
        const wb = XLSX.utils.book_new();
        
        // Feuille 1: Activité Principale
        const mainData = [
            ['Champ', 'Valeur'],
            ['Titre', 'Exemple: Amélioration des infrastructures'],
            ['Description', 'Description détaillée de l\'activité'],
            ['Direction', 'Nom de la direction'],
            ['Province', 'Province1;Province2 (séparés par ;)'],
            ['Livrable', 'Rapport final'],
            ['Type de livrable', 'Rapport'],
            ['Résultat attendu', 'Description du résultat attendu'],
            ['Budget', '50000']
        ];
        const mainSheet = XLSX.utils.aoa_to_sheet(mainData);
        XLSX.utils.book_append_sheet(wb, mainSheet, 'Activité Principale');
        
        // Feuille 2: Sous-activités
        const subData = [
            ['Titre', 'Résultat', 'Province', 'Division responsable', 'Date début', 'Date fin', 'Budget', 'Livrable', 'Type de livrable', 'Autres services'],
            ['Sous-activité 1', 'Résultat 1', 'Kinshasa', 'Division A', '2025-01-01', '2025-03-31', '10000', 'Rapport intermédiaire', 'Rapport', 'Division B;Division C'],
            ['Sous-activité 2', 'Résultat 2', 'Lubumbashi', 'Division B', '2025-04-01', '2025-06-30', '15000', 'PV de réunion', 'PV', '']
        ];
        const subSheet = XLSX.utils.aoa_to_sheet(subData);
        XLSX.utils.book_append_sheet(wb, subSheet, 'Sous-activités');
        
        // Télécharger le fichier
        XLSX.writeFile(wb, 'template_activite.xlsx');
    };

    return (
        <div className="mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                    <FiFile className="mr-2" />
                    Import rapide depuis Excel
                </h3>
                <button
                    type="button"
                    onClick={downloadTemplate}
                    className="flex items-center text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                    <FiDownload className="mr-1" />
                    Télécharger le template
                </button>
            </div>
            
            <div className="flex items-center gap-3">
                <label className="flex-1 cursor-pointer">
                    <div className="flex items-center justify-center px-4 py-3 bg-white border-2 border-primary rounded-lg hover:bg-blue-50 transition-colors">
                        <FiUpload className="mr-2 text-primary" />
                        <span className="text-sm font-medium text-primary">
                            {isProcessing ? "Traitement en cours..." : fileName || "Choisir un fichier Excel"}
                        </span>
                    </div>
                    <input
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={isProcessing}
                    />
                </label>
            </div>
            
            {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                </div>
            )}
            
            {fileName && !error && (
                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-sm text-green-600">
                        ✓ Fichier importé avec succès ! Les champs ont été pré-remplis.
                    </p>
                </div>
            )}
            
            <p className="mt-3 text-xs text-gray-500">
                💡 Astuce : Téléchargez le template pour voir le format attendu. Remplissez-le avec vos données et importez-le pour pré-remplir automatiquement le formulaire.
            </p>
        </div>
    );
};

export default FileImporter;
