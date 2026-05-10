import React from 'react';

const LoadingSpinner = () => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="relative">
                {/* Cercle extérieur animé */}
                <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>

                {/* Année au centre */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-bold">
                        {new Date().getFullYear()}
                    </span>
                </div>
            </div>

            {/* Message de chargement */}
            <div className="absolute mt-24">
                <p className="text-white text-lg font-semibold">Changement d&apos;année en cours...</p>
            </div>
        </div>
    );
};

export default LoadingSpinner;