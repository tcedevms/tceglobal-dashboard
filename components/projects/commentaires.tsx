"use client";

import React, { useState } from "react";
import { BsSendFill } from "react-icons/bs";
import { createAnnotation } from "@/lib/request";
import { usePathname } from "next/navigation";

const Commentaires = ({ details }: any) => {
    const [annotationText, setAnnotationText] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const pathname = usePathname();

    const getLastPathSegmentAsNumber = (): number => {
        const segments = pathname.split("/");
        const lastSegment = segments[segments.length - 1];
        return Number(lastSegment);
    };

    const handleCreateAnnotation = async () => {
        if (!annotationText.trim()) return;

        setIsLoading(true);
        const annotationPayload = {
            text: annotationText,
            type: "Commentaire",
            activityId: getLastPathSegmentAsNumber(),
            userId: 1,
        };
        try {
            await createAnnotation(annotationPayload);
            setAnnotationText("");
            window.location.reload();
        } catch (error) {
            console.log("Erreur lors de la création de l'annotation :", error);
        } finally {
            setIsLoading(false);
        }
    };

    const getInitials = (prenom: string, nom: string) => {
        return `${prenom?.charAt(0) || ''}${nom?.charAt(0) || ''}`.toUpperCase();
    };

    const getAvatarColor = (name: string) => {
        const colors = [
            'bg-blue-500', 'bg-emerald-500', 'bg-purple-500',
            'bg-orange-500', 'bg-pink-500', 'bg-cyan-500',
            'bg-indigo-500', 'bg-teal-500'
        ];
        const index = name?.length % colors.length || 0;
        return colors[index];
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return "À l'instant";
        if (diffMins < 60) return `Il y a ${diffMins} min`;
        if (diffHours < 24) return `Il y a ${diffHours}h`;
        if (diffDays < 7) return `Il y a ${diffDays}j`;
        return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    };

    return (
        <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100/50 overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-700">💬 Commentaires</span>
                        <span className="text-[10px] font-medium px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                            {details?.annotations?.length || 0}
                        </span>
                    </div>
                </div>
            </div>

            {/* Zone de saisie en haut */}
            <div className="px-4 py-3 border-b border-gray-100 bg-white/50">
                <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-medium">Moi</span>
                    </div>
                    <div className="flex-1">
                        <textarea
                            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-gray-400"
                            placeholder="Écrire un commentaire..."
                            rows={2}
                            value={annotationText}
                            onChange={(e) => setAnnotationText(e.target.value)}
                        />
                        <div className="flex justify-end mt-2">
                            <button
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${annotationText.trim()
                                        ? 'bg-primary text-white hover:bg-primary/90'
                                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    }`}
                                onClick={handleCreateAnnotation}
                                disabled={isLoading || !annotationText.trim()}
                            >
                                {isLoading ? (
                                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <BsSendFill className="text-[10px]" />
                                        Envoyer
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Liste des commentaires */}
            <div className="max-h-[300px] overflow-y-auto">
                {details?.annotations && details.annotations.length > 0 ? (
                    <div className="divide-y divide-gray-50">
                        {details.annotations
                            ?.slice()
                            .reverse()
                            .map((annotation: any) => (
                                <div key={annotation.id} className="px-4 py-3 hover:bg-gray-50/50 transition-colors">
                                    <div className="flex gap-3">
                                        {/* Avatar */}
                                        <div className={`w-8 h-8 rounded-full ${getAvatarColor(annotation.user?.nom)} flex items-center justify-center flex-shrink-0`}>
                                            <span className="text-white text-[10px] font-semibold">
                                                {getInitials(annotation.user?.prenom, annotation.user?.nom)}
                                            </span>
                                        </div>

                                        {/* Contenu */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-semibold text-gray-800">
                                                    {`${annotation.user?.prenom || ''} ${annotation.user?.nom || ''}`}
                                                </span>
                                                <span className="text-[10px] text-gray-400">
                                                    {formatTimeAgo(annotation.createdAt)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-600 leading-relaxed">
                                                {annotation.text}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                ) : (
                    <div className="py-10 text-center">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                            <span className="text-xl">💬</span>
                        </div>
                        <p className="text-xs text-gray-400">Aucun commentaire pour le moment</p>
                        <p className="text-[10px] text-gray-300 mt-1">Soyez le premier à commenter</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Commentaires;
