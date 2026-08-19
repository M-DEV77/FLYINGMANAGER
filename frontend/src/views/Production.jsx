import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, User, Landmark } from 'lucide-react';
import { getApiUrl } from '../utils/apiConfig';

export default function Production({ championshipId }) {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [championship, setChampionship] = useState(null);
  const [staffDetail, setStaffDetail] = useState(null);

  const fetchDetails = async () => {
    try {
      const res = await fetch(getApiUrl(`/api/championships/${championshipId}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setChampionship(data);
        
        // Find current logged user in the participants list
        const currentStaff = data.participantes?.find(p => p.usuario_id === user.id);
        if (currentStaff) {
          setStaffDetail(currentStaff);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [championshipId, token, user]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontFamily: 'var(--font-mono)' }}>
        CARREGANDO TELA DA PRODUÇÃO...
      </div>
    );
  }

  return (
    <div style={{ padding: '1.5rem', maxWidth: '500px', margin: '0 auto', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--bg-secondary)', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 1rem', border: '2px solid var(--border-medium)' }}>
          <Shield size={36} style={{ color: 'var(--color-primary)' }} />
        </div>
        <span style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em' }}>
          Equipe de Produção / Staff
        </span>
        <h2 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5rem', marginTop: '0.25rem' }}>
          {user?.nome}
        </h2>
        {championship && (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Campeonato: <strong>{championship.nome}</strong>
          </p>
        )}
      </div>

      {staffDetail && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
              DADOS DO CARGO
            </h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Cargo/Função: <strong>{staffDetail.sub_role || 'Staff Geral'}</strong>
            </p>
            <p style={{ fontSize: '0.9rem' }}>
              Status do Cadastro: <strong style={{ color: 'var(--color-success)' }}>{staffDetail.status_cadastro === 'concluido' ? 'Concluído e Ativo' : 'Pendente'}</strong>
            </p>
          </div>

          <div className="card" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', marginBottom: '0.75rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Landmark size={16} /> REMUNERAÇÃO
            </h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
              Valor do Cachê: <strong>R$ {staffDetail.cache_valor}</strong>
            </p>
            <p style={{ fontSize: '0.9rem' }}>
              Status do Pagamento: <strong style={{ color: staffDetail.status_pagamento === 'Pago' ? 'var(--color-success)' : 'var(--color-danger)' }}>{staffDetail.status_pagamento}</strong>
            </p>
          </div>

        </div>
      )}

      <div style={{ marginTop: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.5' }}>
        Obrigado por ajudar na organização do campeonato! Mantenha contato com a gerência central para alocações em tarefas de palco e segurança.
      </div>

    </div>
  );
}
