const AwardCard = ({ name, percent, rank }) => {
    // Déterminer la couleur et l'icône en fonction du rang
    const getRankInfo = () => {
        switch (rank) {
            case 1:
                return { color: "bg-amber-400", icon: "🥇", textColor: "text-amber-700" };
            case 2:
                return { color: "bg-gray-300", icon: "🥈", textColor: "text-gray-600" };
            case 3:
                return { color: "bg-amber-600", icon: "🥉", textColor: "text-amber-800" };
            default:
                return { color: "bg-blue-100", icon: "🏅", textColor: "text-blue-600" };
        }
    };

    const rankInfo = getRankInfo();

    return (
        <div className="flex flex-col items-center p-2 py-1 bg-white rounded-md shadow-sm hover:shadow-md transition-shadow duration-300 w-full max-w-[140px] mx-auto m-0.5 cursor-pointer">
            {/* Trophée */}
            <div className={`w-7 h-7 ${rankInfo.color} rounded-full flex items-center justify-center text-sm mb-1`}>
                {rankInfo.icon}
            </div>

            {/* Nom de la direction */}
            <h3 className="text-[10px] font-semibold text-gray-800 mb-0.5 text-center line-clamp-2">{name}</h3>

            {/* Pourcentage */}
            <div className={`text-sm font-bold ${rankInfo.textColor}`}>
                {percent}%
            </div>
        </div>
    );
};

export default AwardCard;