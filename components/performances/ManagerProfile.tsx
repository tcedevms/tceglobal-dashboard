import React from 'react';
import { User } from 'lucide-react';

interface ManagerProfileProps {
  name: string;
  title: string;
  photoUrl?: string;
  department: string;
  darkTextInDarkMode?: boolean;
}

const ManagerProfile: React.FC<ManagerProfileProps> = ({
  name,
  title,
  photoUrl,
}) => {
  return (
    <div className="flex flex-col items-center text-center mb-2 md:mb-3">
      {/* Photo container Z80 */}
      <div className="relative w-12 md:w-16 h-12 md:h-16 rounded-full overflow-hidden border-2 border-white shadow-md mb-1.5 md:mb-2 mx-auto ring-2 ring-emerald-100">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-100 to-teal-100">
            <User size={20} className="text-emerald-400 md:w-6 md:h-6" />
          </div>
        )}
      </div>

      {/* Name and Title Z80 */}
      <h3 className="text-[10px] md:text-xs font-bold text-gray-800 line-clamp-1">{name}</h3>
      <p className="text-[9px] md:text-[10px] text-gray-500 line-clamp-2 max-w-[150px] md:max-w-[180px]">{title}</p>
    </div>
  );
};

export default ManagerProfile;