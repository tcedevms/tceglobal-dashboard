import { useEffect, useState } from "react";
import { getLogs } from './../../lib/request';

interface Log {
    id: string;
    table: string;
    action: string;
    oldData: Record<string, any>;
    newData: Record<string, any>;
    timestamp: string;
    user: string;
    createdAt: string;
}

const Logs = () => {
    const [logs, setLogs] = useState<Log[]>([]);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const data = await getLogs("sous-activity");
                setLogs(data);
            } catch (error) {
                console.log("Erreur lors de la récupération des logs :", error);
            }
        };

        fetchLogs();
    }, []);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString(); // Formatage de la date selon les préférences locales
    };

    const renderChanges = (oldData: Record<string, any>, newData: Record<string, any>) => {
        const changes: JSX.Element[] = [];

        // Vérifier si oldData et newData sont des objets valides
        const safeOldData = oldData || {};
        const safeNewData = newData || {};

        // Créer un ensemble de toutes les clés dans oldData et newData
        const allKeys = new Set([...Object.keys(safeOldData), ...Object.keys(safeNewData)]);

        if (allKeys.size === 0) {
            return <p className="text-sm text-gray-500">Aucune modification détectée.</p>;
        }

        allKeys.forEach((key) => {
            const oldValue = safeOldData[key];
            const newValue = safeNewData[key];

            changes.push(
                <p key={key} className="text-sm">
                    <span className="font-semibold">{key}:</span>{" "}
                    {oldValue !== undefined && (
                        <span className="text-red-500 line-through">{oldValue || "aucune modif"}</span>
                    )}
                    {oldValue !== undefined && newValue !== undefined && " → "}
                    {newValue !== undefined && (
                        <span className="text-green-500">{newValue || "aucune modif"}</span>
                    )}
                </p>
            );
        });

        return changes;
    };
    return (
        <div className="w-1/2 h-full p-4">
            <div className="space-y-4">
                {logs.map((log) => (
                    <div key={log.id} className="space-y-2 border-b pb-4">
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="font-semibold text-lg">{log.action}</span>
                                <span className="text-sm text-gray-500">
                                    Sous-activité concernée : <span className="font-medium">{log.oldData.titre}</span>
                                </span>
                            </div>
                            <span className="text-sm text-gray-500">
                                {log.user} · {formatDate(log.createdAt)}
                            </span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            {renderChanges(log.oldData, log.newData)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Logs;