import React from "react";
import ReactDOM from "react-dom";
import MarcheDetailsModal from "../../app/suivi-des-marches/modalDetails";

import type { Marche } from '../../lib/types';

interface ModalMarchesProps {
  open: boolean;
  onClose: () => void;
  marches: Marche[];
}

const formatMontant = (montant: string) => {
  return Number(montant).toLocaleString("fr-FR", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
};

const formatDeadline = (deadline: string) => {
  if (!deadline) return '';
  const match = deadline.match(/T([1-4])(?:\s*(\d{4}))?/i);
  if (match) {
    const trimestre = match[1];
    const annee = match[2] || '';
    const mois = { '1': 'Mars', '2': 'Juin', '3': 'Septembre', '4': 'Décembre' }[trimestre];
    return mois + (annee ? ' ' + annee : '');
  }
  return deadline;
};

const ModalMarches: React.FC<ModalMarchesProps> = ({ open, onClose, marches }) => {
  const [selectedMarche, setSelectedMarche] = React.useState<Marche | null>(null);

  React.useEffect(() => {
    if (!open) setSelectedMarche(null);
  }, [open]);

  if (!open) return null;

  // Utilisation d'un portail pour rendre le modal global
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-auto relative">
        <button
          className="absolute top-4 right-4 text-gray-500 hover:text-red-500 text-3xl font-bold p-3 rounded-full bg-white/70 shadow-lg transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-400"
          style={{ lineHeight: 1, width: 52, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={onClose}
          aria-label="Fermer"
        >
          ×
        </button>
        <h2 className="text-2xl font-bold text-blue-900 mb-4">Liste des marchés</h2>
        {selectedMarche ? (
          <MarcheDetailsModal marche={selectedMarche} onClose={() => setSelectedMarche(null)} />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white border rounded-lg">
              <thead>
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-bold text-blue-800 uppercase tracking-wider">N°</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-800 uppercase tracking-wider">Intitulé</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-800 uppercase tracking-wider">Service</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-800 uppercase tracking-wider">Montant</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-800 uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-blue-800 uppercase tracking-wider">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {marches.length === 0 ? (
                  <tr><td colSpan={5} className="text-center py-8 text-gray-400">Aucun marché trouvé.</td></tr>
                ) : (
                  marches.map((marche, idx) => (
                    <tr
                      key={marche.id}
                      className="hover:bg-blue-50 cursor-pointer transition-all group"
                      onClick={() => setSelectedMarche(marche)}
                    >
                      <td className="px-3 py-4 text-sm text-gray-700 font-bold text-center">{idx + 1}</td>
                      <td className="px-6 py-4 text-sm font-medium text-blue-900 group-hover:underline max-w-xs truncate">{marche.intitule}</td>
                      <td className="px-4 py-4 text-sm text-blue-700">{
                        typeof marche.service === "object" && marche.service !== null
                          ? ('nom' in marche.service && typeof marche.service.nom === 'string')
                            ? marche.service.nom
                            : ('label' in marche.service && typeof marche.service.label === 'string')
                              ? marche.service.label
                              : "[objet]"
                          : marche.service
                      }</td>
                      <td className="px-4 py-4 text-sm text-green-700 font-semibold">{formatMontant(marche.montant)}</td>
                      <td className="px-4 py-4 text-sm text-purple-700">{marche.type}</td>
                      <td className="px-4 py-4 text-sm text-cyan-700">{formatDeadline(marche.deadline)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>,
    typeof window !== 'undefined' ? document.body : (null as any)
  );
};

export default ModalMarches;
