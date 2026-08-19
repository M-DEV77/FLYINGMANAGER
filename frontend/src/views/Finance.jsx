import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, TrendingUp, TrendingDown, DollarSign, Percent } from 'lucide-react';
import { getApiUrl } from '../utils/apiConfig';

export default function Finance({ championshipId, navigateTo }) {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFinance = async () => {
      try {
        const res = await fetch(getApiUrl(`/api/championships/${championshipId}/finance`), {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const resData = await res.json();
          setData(resData);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFinance();
  }, [championshipId, token]);

  if (loading) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Carregando dados financeiros...</div>;
  }

  if (!data) {
    return <div style={{ padding: '3rem', textAlign: 'center' }}>Erro ao carregar dados financeiros.</div>;
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1200px', margin: '0 auto' }}>
      <button
        onClick={() => navigateTo(`championship/${championshipId}`)}
        className="btn btn-secondary"
        style={{ marginBottom: '1.5rem' }}
      >
        <ArrowLeft size={16} /> Voltar ao Campeonato
      </button>

      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-mono)', fontSize: '2rem', letterSpacing: '0.02em' }}>
          RESUMO FINANCEIRO DO EVENTO
        </h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Detalhamento de receitas brutas, custos operacionais e impostos projetados.
        </p>
      </div>

      {/* Highlights Widgets */}
      <div className="grid grid-cols-3" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
        
        {/* Total Revenues */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', borderLeft: '4px solid #ffffff' }}>
          <div style={{ backgroundColor: 'var(--border-light)', padding: '0.75rem', borderRadius: '8px', color: '#ffffff' }}>
            <TrendingUp size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '600' }}>
              Receitas Totais
            </span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.25rem' }}>
              {formatCurrency(data.receitas.total)}
            </h2>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', borderLeft: '4px solid #8e8e93' }}>
          <div style={{ backgroundColor: 'var(--border-light)', padding: '0.75rem', borderRadius: '8px', color: '#8e8e93' }}>
            <TrendingDown size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '600' }}>
              Despesas / Custos
            </span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.25rem' }}>
              {formatCurrency(data.despesas.total)}
            </h2>
          </div>
        </div>

        {/* Net Profit */}
        <div className="card" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          borderLeft: `4px solid ${data.lucroLiquido >= 0 ? '#ffffff' : 'var(--color-danger)'}`
        }}>
          <div style={{
            backgroundColor: 'var(--border-light)',
            padding: '0.75rem',
            borderRadius: '8px',
            color: data.lucroLiquido >= 0 ? '#ffffff' : 'var(--color-danger)'
          }}>
            <DollarSign size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '600' }}>
              Resultado Líquido
            </span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginTop: '0.25rem' }}>
              {formatCurrency(data.lucroLiquido)}
            </h2>
          </div>
        </div>

      </div>

      {/* Grid: Detailed Breakdown */}
      <div className="grid grid-cols-2" style={{ gap: '2rem' }}>
        
        {/* Receitas Card */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
            ENTRADAS (RECEITAS)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Inscrições Pagas</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {data.detalhes.dancarinosPagos} competidores pagos a {formatCurrency(data.detalhes.precoInscricao)} cada.
                </p>
              </div>
              <span style={{ fontWeight: '600' }}>{formatCurrency(data.receitas.inscricoes)}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Patrocínios Financeiros</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Soma de verbas de apoiadores em dinheiro.
                </p>
              </div>
              <span style={{ fontWeight: '600' }}>{formatCurrency(data.receitas.patrocinios)}</span>
            </div>
          </div>
        </div>

        {/* Despesas Card */}
        <div className="card">
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
            SAÍDAS (DESPESAS)
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Cachês Contratados</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Custo total de MCs, DJs, Jurados e Staffs.
                </p>
              </div>
              <span style={{ fontWeight: '600' }}>{formatCurrency(data.despesas.caches)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
              <div>
                <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>Custo de Premiação</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Rateio proporcional ou prêmio fixo programado.
                </p>
              </div>
              <span style={{ fontWeight: '600' }}>{formatCurrency(data.despesas.premiacao)}</span>
            </div>
          </div>
        </div>

        {/* Taxes & Estimations Card */}
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem', marginBottom: '1.25rem' }}>
            TRIBUTAÇÃO E RETENÇÕES PROJETADAS
          </h3>
          <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <Percent size={16} /> Impostos sobre Faturamento
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Retenção média projetada de 15% calculada sobre as receitas brutas (R$ {data.receitas.total.toFixed(2)}).
              </p>
            </div>
            <span style={{ fontWeight: '600', color: 'var(--color-danger)' }}>
              - {formatCurrency(data.impostos)}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
