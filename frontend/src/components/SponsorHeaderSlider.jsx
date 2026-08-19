import React, { useState, useEffect } from 'react';
import { ExternalLink, Award } from 'lucide-react';
import { getImgUrl } from '../utils/imageUrl';

export default function SponsorHeaderSlider({ sponsors = [], intervalSeconds = 5, style = {}, large = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);

  // Normalize list of sponsors (extract details if inside 'detalhesSponsor')
  const sponsorList = React.useMemo(() => {
    if (!sponsors || sponsors.length === 0) return [];
    return sponsors.map((item) => {
      const details = item.detalhesSponsor || item.sponsor || item;
      const isMaster = item.is_master || details.is_master;
      return {
        id: item.id || details.id,
        nome: details.nome_social || details.nome || 'Patrocinador Oficial',
        logo: details.logo_url || null,
        link: details.link_social || null,
        tipo: isMaster ? 'PATROCÍNIO MASTER' : (item.tipo_apoio || 'Apoio Oficial'),
        isMaster
      };
    });
  }, [sponsors]);

  // Interval timer for slider
  useEffect(() => {
    if (sponsorList.length <= 1) return;

    const duration = Math.max((intervalSeconds || 5) * 1000, 1000);
    const interval = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % sponsorList.length);
        setIsFading(false);
      }, 300); // 300ms fade transition
    }, duration);

    return () => clearInterval(interval);
  }, [sponsorList.length, intervalSeconds]);

  if (sponsorList.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(8px)',
          border: '1px solid var(--border-medium, rgba(255, 255, 255, 0.12))',
          borderRadius: '10px',
          padding: large ? '0.55rem 1.15rem' : '0.4rem 0.85rem',
          maxWidth: '320px',
          ...style
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1, minWidth: 0 }}>
          <div
            style={{
              width: large ? '38px' : '28px',
              height: large ? '38px' : '28px',
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 179, 0, 0.15)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Award size={large ? 20 : 16} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <span
              style={{
                fontSize: large ? '0.75rem' : '0.65rem',
                color: 'var(--color-primary)',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                lineHeight: 1.1,
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                overflow: 'hidden'
              }}
            >
              ⭐ PATROCÍNIO MASTER
            </span>
            <span
              style={{
                fontSize: large ? '1.1rem' : '0.825rem',
                fontWeight: 700,
                color: 'var(--text-primary, #ffffff)',
                whiteSpace: 'nowrap',
                textOverflow: 'ellipsis',
                overflow: 'hidden'
              }}
            >
              Flying Boys Crew desde 1977
            </span>
          </div>
        </div>
      </div>
    );
  }

  const current = sponsorList[currentIndex % sponsorList.length];
  const logoSize = large ? '38px' : '28px';
  const labelSize = large ? '0.75rem' : '0.65rem';
  const nameSize = large ? '1.1rem' : '0.825rem';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        backgroundColor: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(8px)',
        border: '1px solid var(--border-medium, rgba(255, 255, 255, 0.12))',
        borderRadius: '10px',
        padding: large ? '0.55rem 1.15rem' : '0.4rem 0.85rem',
        maxWidth: '320px',
        transition: 'all 0.3s ease',
        ...style
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1, minWidth: 0 }}>
        {/* Logo or Icon */}
        {current.logo ? (
          <img
            src={getImgUrl(current.logo)}
            alt={current.nome}
            style={{
              width: logoSize,
              height: logoSize,
              borderRadius: '6px',
              objectFit: 'contain',
              backgroundColor: '#fff',
              padding: '2px',
              transition: 'opacity 0.3s ease',
              opacity: isFading ? 0 : 1
            }}
          />
        ) : (
          <div
            style={{
              width: logoSize,
              height: logoSize,
              borderRadius: '6px',
              backgroundColor: 'rgba(255, 179, 0, 0.15)',
              color: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'opacity 0.3s ease',
              opacity: isFading ? 0 : 1
            }}
          >
            <Award size={large ? 20 : 16} />
          </div>
        )}

        {/* Sponsor Name & Type */}
        <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', transition: 'opacity 0.3s ease', opacity: isFading ? 0 : 1 }}>
          <span
            style={{
              fontSize: labelSize,
              color: 'var(--color-primary)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              lineHeight: 1.1,
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              overflow: 'hidden'
            }}
          >
            {current.isMaster ? '⭐ PATROCÍNIO MASTER' : `PATROCINADOR • ${current.tipo}`}
          </span>
          <span
            style={{
              fontSize: nameSize,
              fontWeight: 700,
              color: 'var(--text-primary, #ffffff)',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
              overflow: 'hidden'
            }}
          >
            {current.nome}
          </span>
        </div>
      </div>

      {/* External link icon if present */}
      {current.link && (
        <a
          href={current.link}
          target="_blank"
          rel="noopener noreferrer"
          title={`Visitar ${current.nome}`}
          style={{
            color: 'var(--text-secondary, #a1a1aa)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            borderRadius: '4px',
            transition: 'color 0.2s'
          }}
          onMouseOver={(e) => (e.currentTarget.style.color = 'var(--color-primary)')}
          onMouseOut={(e) => (e.currentTarget.style.color = 'var(--text-secondary, #a1a1aa)')}
        >
          <ExternalLink size={14} />
        </a>
      )}

      {/* Slide indicator dots if multiple sponsors */}
      {sponsorList.length > 1 && (
        <div style={{ display: 'flex', gap: '3px', alignItems: 'center', marginLeft: '0.25rem' }}>
          {sponsorList.map((_, idx) => (
            <div
              key={idx}
              style={{
                width: idx === (currentIndex % sponsorList.length) ? '12px' : '4px',
                height: '4px',
                borderRadius: '2px',
                backgroundColor: idx === (currentIndex % sponsorList.length) ? 'var(--color-primary)' : 'rgba(255, 255, 255, 0.2)',
                transition: 'all 0.3s ease'
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
