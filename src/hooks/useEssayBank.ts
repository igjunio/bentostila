import { useEffect, useState } from 'react';
import type { EssayBank } from '../types/essay';

let cachedBank: EssayBank | null = null;

export interface UseEssayBankReturn {
  bank: EssayBank | null;
  loading: boolean;
  error: string | null;
}

export function useEssayBank(): UseEssayBankReturn {
  const [bank, setBank] = useState<EssayBank | null>(() => cachedBank);
  const [loading, setLoading] = useState<boolean>(() => cachedBank === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cachedBank) {
      setBank(cachedBank);
      setLoading(false);
      return;
    }

    let active = true;

    async function fetchEssayBank() {
      try {
        const url = `${import.meta.env.BASE_URL}data/redacoes.json`;
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) {
          throw new Error(`Erro HTTP ${res.status} ao carregar o banco de redações.`);
        }
        const data = (await res.json()) as EssayBank;
        if (!active) return;
        cachedBank = data;
        setBank(data);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar data/redacoes.json.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchEssayBank();

    return () => {
      active = false;
    };
  }, []);

  return { bank, loading, error };
}
