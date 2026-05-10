import React, { useState, useEffect } from 'react'
import { getBankSoldes, getTotalSolde, getTotalSoldeBytype } from './../../lib/request'

interface BankSolde {
    id: number;
    date: string;
    solde: string;
    compte: {
        numeroCompte: string;
        devise: string;
        intitule: string | null;
        banque: {
            id: number;
            banque: string;
            logo: string;
        };
    };
}


const Treso = () => {
    const [expandedBanks, setExpandedBanks] = useState<Record<string, boolean>>({});
    const handleToggle = (bankName: string) => {
        setExpandedBanks(prev => ({ ...prev, [bankName]: !prev[bankName] }));
    };
    const [bankSoldes, setBankSoldes] = useState<BankSolde[]>([]);
    const [soldeTotal, setSoldeTotal] = React.useState<any>([]);
    const [totalType, setTotalType] = React.useState<any>([]);
    const getBankTotal = (bankName: string): number => {
        return bankSoldes
            .filter(solde => solde.compte.banque.banque === bankName)
            .reduce((total, solde) => total + parseFloat(solde.solde), 0);
    };

    const getBankAccounts = (bankName: string): BankSolde[] => {
        return bankSoldes?.filter(solde => solde.compte.banque.banque === bankName);
    };

    const getUniqueBanks = (): string[] => {
        const uniqueBanks = new Set(bankSoldes?.map(solde => solde.compte.banque.banque));
        return Array.from(uniqueBanks);
    };


    const fetchBankSoldes = async () => {
        try {
            const data = await getBankSoldes();
            setBankSoldes(data || []);
        } catch (error) {
            console.log("Failed to fetch bank soldes:", error);
        }
    };
    const fetchTotalSold = async () => {
        try {
            const data = await getTotalSolde()
            setSoldeTotal(data)
            console.log("total solde", data)
        } catch (error) {
            console.log("Failed to fetch TDR:", error);
        }
    };


    const fetchSoldeByType = async () => {
        try {
            const data = await getTotalSoldeBytype()
            setTotalType(data)
        } catch (error) {
            console.log("Failed to fetch TDR:", error);
        }
    }

    useEffect(() => {

        fetchTotalSold()
        fetchBankSoldes()
        fetchSoldeByType()
    }, []);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('fr-CH', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };
    return (
        <div className="mt-8">
            <h2 className="text-center text-white font-bold mb-5 text-[20px] ">Trésorerie par banque</h2>
            <div className="flex justify-between mb-8">
                <div className="bg-[#f9a231] p-4 rounded-lg w-[33%]">
                    <h4 className="text-white text-sm">Total Solde Comptes Banque</h4>
                    <h3 className="text-2xl font-bold my-2 text-white">{formatCurrency(soldeTotal.totalSolde)} $US</h3>
                </div>

                <div className="bg-[#00727e] p-4 rounded-lg w-[33%] flex justify-between items-center">
                    <div>
                        <h4 className="text-white text-sm">Total Liquidité Disponible</h4>
                        <h3 className="text-2xl font-bold my-2 text-white">{formatCurrency(soldeTotal.totalSolde - totalType.investissement)}</h3>
                    </div>

                    {/* Graphique circulaire */}
                    <div className="relative w-16 h-16">

                    </div>
                </div>

                <div className="bg-[#947aff] p-4 rounded-lg w-[33%] flex justify-between items-center">
                    <div>
                        <h4 className="text-white text-sm">Total Placement</h4>
                        <h3 className="text-2xl font-bold text-white my-2">{formatCurrency(totalType.investissement)}</h3>
                    </div>

                    {/* Graphique circulaire */}
                    <div className="relative w-16 h-16">

                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getUniqueBanks().map((bankName) => {
                    const bankTotal = getBankTotal(bankName);
                    const accounts = getBankAccounts(bankName);
                    const expanded = expandedBanks[bankName] || false;
                    return (
                        <div
                            key={bankName}
                            className="bg-white/30 backdrop-blur-md rounded-lg p-0 border border-white/30 shadow transition-all duration-300"
                        >
                            <button
                                className="w-full flex items-center justify-between p-4 focus:outline-none cursor-pointer hover:bg-white/40 rounded-lg transition"
                                onClick={() => handleToggle(bankName)}
                                aria-expanded={expanded}
                                aria-controls={`bank-details-${bankName}`}
                                type="button"
                            >
                                <h3 className="font-bold text-white text-left">{bankName}</h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-white font-bold">{formatCurrency(bankTotal)}</span>
                                    <span
                                        className={`transition-transform duration-300 text-white ${expanded ? 'rotate-180' : ''}`}
                                        aria-hidden="true"
                                    >
                                        ▼
                                    </span>
                                </div>
                            </button>
                            <div
                                id={`bank-details-${bankName}`}
                                className={`overflow-hidden transition-all duration-300 ${expanded ? 'max-h-96 opacity-100 py-2 px-4' : 'max-h-0 opacity-0 px-4'}`}
                                style={{ transitionProperty: 'max-height, opacity, padding' }}
                            >
                                <div className="space-y-2">
                                    {accounts.map((account) => (
                                        <div key={account.id} className="bg-white/20 p-2 rounded flex justify-between items-center">
                                            <div>
                                                <p className="text-xs text-white">{account.compte.numeroCompte}</p>
                                                <p className="text-xs text-white">{account.compte.devise}</p>
                                            </div>
                                            <span className="font-bold text-white">
                                                {formatCurrency(parseFloat(account.solde))}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    )
}

export default Treso