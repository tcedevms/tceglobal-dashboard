"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProgressBar from "@/components/progressBar";
import Image from 'next/image';
import { getProgresionByDirection, getDirectionGenerale } from './../../lib/request';

interface Division {
  id: number;
  division: string;
  directionId: number;
}

interface Direction {
  id: number;
  direction: string;
  directionGeneraleId: number;
  division: Division[];
}

interface DirectionGenerale {
  id: number;
  directionGenerale: string;
  direction: Direction[];
}

interface Progression {
  direction: string;
  progression: number;
  totalActivity: number;
  totalSub: number;
}

const Page = () => {
  const router = useRouter();
  const [data, setData] = useState<DirectionGenerale[]>([]);
  const [openCardId, setOpenCardId] = useState<number | null>(null);
  const [userName, setUserName] = useState(" ");
  const [progression, setProgression] = useState<Progression[]>([]);
  const [userTitle, setUserTitle] = useState("monsieur");
  const [greeting, setGreeting] = useState("Bonjour");

  const handleProgressionByDIrection = async () => {
    try {
      const data = await getProgresionByDirection();
      console.log("data progression", data);
      setProgression(data || []);
    } catch (error) {
      console.log("Failed to fetch progression:", error);
    }
  };

  useEffect(() => {
    const currentHour = new Date().getHours();
    setGreeting(currentHour < 18 ? "Bonjour" : "Bonsoir");

    const userData = localStorage.getItem("usr");
    if (userData) {
      try {
        const user = JSON.parse(userData);
        const fullName = `${user?.prenom} ${user?.nom}`;
        setUserName(fullName);
        const title = user?.sexe === "M" ? "monsieur" : "madame";
        setUserTitle(title);
      } catch (error) {
        console.log("Erreur lors du parsing de l'objet utilisateur :", error);
      }
    }

    const fetchData = async () => {
      try {
        const jsonData: any = await getDirectionGenerale();
        console.log("directions general from from", jsonData);
        setData(jsonData);
      } catch (error) {
        console.log("Error fetching data:", error);
      }
    };
    fetchData();
    handleProgressionByDIrection();
  }, []);

  const toggleCard = (id: number) => {
    setOpenCardId((prevId) => (prevId === id ? null : id));
  };

  const getProgressionForDirection = (directionName: string) => {
    const progressionData = progression.find((p) => p.direction === directionName);
    return progressionData ? progressionData : { progression: 0, totalActivity: 0, totalSub: 0 };
  };

  const calculateAverageProgression = (directions: Direction[]) => {
    if (directions.length === 0) return 0;

    const totalProgression = directions.reduce((sum, dir) => {
      const progressionData = getProgressionForDirection(dir.direction);
      return sum + progressionData.progression;
    }, 0);

    return Math.floor(totalProgression / directions.length);
  };

  return (
    <div className="h-[calc(100vh-48px)] bg-gradient-to-tr from-[#f6f6f8] via-[#e7e9fb] to-[#f0f3fa] flex ml-[191px] mt-12 items-stretch">
      {/* Sidebar */}
      <div className="absolute left-0 top-0 h-full w-[64px] bg-white/80 backdrop-blur-lg flex flex-col items-center py-3 shadow-xl border-r border-gray-100">
        <div className="flex flex-col gap-3 mt-3">
          <div className="w-[32px] h-[32px] bg-gradient-to-tr from-blue-200 via-purple-200 to-indigo-200 rounded-full shadow-md flex items-center justify-center mb-3 ring-3 ring-primary/10"></div>
          <div className="w-[32px] h-[32px] bg-gradient-to-tr from-indigo-200 via-pink-100 to-blue-100 rounded-full shadow-md flex items-center justify-center mb-3 ring-3 ring-secondary/10"></div>
          <div className="w-[32px] h-[32px] bg-gradient-to-tr from-green-100 via-blue-100 to-purple-100 rounded-full shadow-md flex items-center justify-center mb-3 ring-3 ring-green-300/10"></div>
          <div className="w-[32px] h-[32px] bg-gradient-to-tr from-yellow-100 via-pink-100 to-blue-100 rounded-full shadow-md flex items-center justify-center mb-3 ring-3 ring-yellow-300/10"></div>
        </div>
      </div>

      {/* Main Content */}
      <div className="w-3/4 flex flex-col justify-center px-6 py-4 overflow-y-auto">
        {/* Header */}
        <h1 className="text-2xl font-extrabold text-gray-800 tracking-tight">
          {greeting}{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary animate-gradient-x">
            {userTitle} {userName || "John"}
          </span>
        </h1>
        <h2 className="text-lg font-semibold text-gray-500 mt-1">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary">
            Que voulez-vous suivre aujourd&apos;hui ?
          </span>
        </h2>

        <p className="text-gray-400 text-xs mt-1">
          Ici vous avez une vue 360 de l&apos;ensemble des activités au sein du Fonarev
        </p>

        {/* Prompts Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8 w-full items-start justify-items-center">
          {data.map((dg) => {
            const averageProgression = calculateAverageProgression(dg.direction);
            return (
              <div
                key={dg.id}
                onClick={() => toggleCard(dg.id)}
                className={`relative w-full bg-white/70 backdrop-blur-2xl shadow-lg rounded-xl flex flex-col items-center text-gray-700 hover:shadow-xl p-4 cursor-pointer transition-all duration-300 border border-gray-100 group overflow-hidden ${openCardId === dg.id ? "ring-3 ring-purple-400/40 scale-[1.02] z-10" : "hover:ring-2 hover:ring-primary/20"}`}
                style={{ minHeight: 200 }}
              >
                {/* Halo animé au hover */}
                <div className="absolute inset-0 pointer-events-none rounded-xl group-hover:bg-gradient-to-br group-hover:from-primary/10 group-hover:to-purple-200/10 transition-all duration-500" />
                <div className="relative z-10 flex flex-col items-center w-full">
      <div className="relative w-28 h-16 bg-white rounded-lg overflow-hidden flex items-center justify-center shadow-sm">
  <Image
    src="/logo360.png"
    alt="logo"
    fill
    priority
    className="object-contain p-2"
  />
</div>
                  <h4 className="text-center font-semibold text-sm text-gray-800 mb-1 tracking-tight">
                    {dg.directionGenerale === "Direction Génerale" ? "Autres services spécialisés" : dg.directionGenerale}
                  </h4>
                  <div className="w-full mt-2 flex justify-between items-center">
                    <div className="w-4/5">
                      <ProgressBar progressLevel={averageProgression} />
                    </div>
                    <span className="ml-2 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold shadow text-xs border border-blue-100">
                      {averageProgression}%
                    </span>
                  </div>
                  {/* Section déroulante avec animation */}
                  <div
                    className={`w-full transition-all duration-500 overflow-visible ${openCardId === dg.id ? "max-h-[800px] opacity-100 mt-4" : "max-h-0 opacity-0 mt-0"}`}
                  >
                    {openCardId === dg.id && (
                      <div className="w-full">
                        {dg.direction.map((dir) => {
                          const progressionData = getProgressionForDirection(dir.direction);
                          const progressionInteger = Math.floor(progressionData.progression);
                          return (
                            <div
                              key={dir.id}
                              onClick={(e) => {
                                e.preventDefault();
                                router.push(`/suivi-des-activites?direction=${encodeURIComponent(dir.direction)}&PAGE=1`);
                              }}
                              className="bg-gradient-to-r from-gray-50 via-white to-blue-50/50 p-3 mt-2 rounded-lg shadow border border-gray-100 flex flex-col w-full transform transition-all duration-300 ease-in-out hover:scale-[1.03] hover:shadow-xl hover:-translate-y-0.5 hover:z-20 cursor-pointer group"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <h5 className="font-semibold text-gray-800 text-xs truncate max-w-[70%]">{dir.direction}</h5>
                                <span className="px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[10px] font-bold border border-purple-100">
                                  {progressionInteger}%
                                </span>
                              </div>
                              <div className="flex items-center gap-2 mb-1">
                                <div className="w-4/5">
                                  <ProgressBar progressLevel={progressionData.progression} />
                                </div>
                                <span className="text-[10px] font-medium text-gray-500">
                                  {progressionData.totalActivity} activités
                                </span>
                              </div>
                              <div className="text-[9px] text-gray-400 font-medium">
                                {progressionData.totalSub} Sous-activités
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="w-1/4 bg-[url('/bg1.jpg')] bg-cover bg-center bg-no-repeat"></div>
    </div>
  );
};

export default Page;