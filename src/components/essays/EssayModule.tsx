import { AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useEssayBank } from '../../hooks/useEssayBank';
import { EssayCatalog } from './EssayCatalog';
import { EssayReader } from './EssayReader';

export function EssayModule() {
  const { bank, loading, error } = useEssayBank();
  const [selectedEssayId, setSelectedEssayId] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-paper-muted dark:text-night-muted">
        <Loader2 className="w-6 h-6 animate-spin text-indigo-500 dark:text-indigo-400" />
        <p className="text-sm font-medium">Carregando propostas de redação...</p>
      </div>
    );
  }

  if (error || !bank) {
    return (
      <div className="my-12 rounded-3xl p-7 bg-paper-card dark:bg-night-card border border-rose-500/30 text-center">
        <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
        <h1 className="text-base font-bold">Erro ao carregar redações</h1>
        <p className="mt-2 text-sm text-paper-muted dark:text-night-muted">
          {error ?? 'Arquivo data/redacoes.json indisponível.'}
        </p>
      </div>
    );
  }

  const selectedEssay = selectedEssayId
    ? bank.redacoes.find((item) => item.id === selectedEssayId) ?? null
    : null;

  const handleSelectEssay = (essayId: string) => {
    setSelectedEssayId(essayId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToCatalog = () => {
    setSelectedEssayId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (selectedEssay) {
    return <EssayReader essay={selectedEssay} onBack={handleBackToCatalog} />;
  }

  return <EssayCatalog essays={bank.redacoes} onSelectEssay={handleSelectEssay} />;
}
