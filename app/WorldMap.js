'use client';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CONTINENTS, SEAS } from './worldData';

const h = React.createElement;
const COUNTRY_COLORS = ['#e11d48', '#8b5cf6', '#0284c7', '#d97706', '#db2777', '#4f46e5', '#059669', '#ea580c', '#7c3aed', '#0891b2'];

export default function WorldMap({
  allProvinces,
  countries,
  ownedProvMap,
  countryCapitals,
  selectedProvs,
  toggleProvince,
  setTab,
  isEn,
  box,
  inp,
  btn
}) {
  const [mapZoom, setMapZoom] = useState('WORLD');
  const [provSearch, setProvSearch] = useState('');
  const [hoveredProv, setHoveredProv] = useState(null);
  const canvasRef = useRef(null);

  const continentZoomLabels = {
    'WORLD': isEn ? '🌍 World View (All 15k)' : '🌍 Vue Mondiale (Toutes)',
    'Europa': isEn ? '🔍 Zoom Europa' : '🔍 Zoom Europa',
    'Ameria Nord': isEn ? '🔍 Zoom North Ameria' : '🔍 Zoom Ameria Nord',
    'Ameria Sud': isEn ? '🔍 Zoom South Ameria' : '🔍 Zoom Ameria Sud',
    'Afriqua': isEn ? '🔍 Zoom Afriqua' : '🔍 Zoom Afriqua',
    'Asiana': isEn ? '🔍 Zoom Asiana' : '🔍 Zoom Asiana',
    'Oceania': isEn ? '🔍 Zoom Oceania' : '🔍 Zoom Oceania',
  };

  const zoomBox = useMemo(() => {
    if (mapZoom === 'Ameria Nord') return { x: 1, y: 7, w: 37, h: 42 };
    if (mapZoom === 'Ameria Sud') return { x: 14, y: 46, w: 28, h: 45 };
    if (mapZoom === 'Europa') return { x: 36, y: 7, w: 28, h: 33 };
    if (mapZoom === 'Afriqua') return { x: 36, y: 37, w: 32, h: 47 };
    if (mapZoom === 'Asiana') return { x: 58, y: 7, w: 42, h: 50 };
    if (mapZoom === 'Oceania') return { x: 67, y: 55, w: 33, h: 34 };
    return { x: 0, y: 4, w: 100, h: 90 };
  }, [mapZoom]);

  const visibleMapProvs = useMemo(() => {
    const q = provSearch.trim().toLowerCase();
    return allProvinces.filter((p) => {
      const owner = ownedProvMap[p.name]?.countryName || '';
      return p.x >= zoomBox.x && p.x <= zoomBox.x + zoomBox.w &&
        p.y >= zoomBox.y && p.y <= zoomBox.y + zoomBox.h &&
        (!q || p.name.toLowerCase().includes(q) || p.name_en.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || owner.toLowerCase().includes(q));
    });
  }, [allProvinces, zoomBox, provSearch, ownedProvMap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // Fond océan
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, W, H);

    const toPxX = (gx) => ((gx - zoomBox.x) / zoomBox.w) * W;
    const toPxY = (gy) => ((gy - zoomBox.y) / zoomBox.h) * H;
    const scaleX = W / zoomBox.w;
    const scaleY = H / zoomBox.h;

    // Noms des mers
    ctx.fillStyle = 'rgba(125, 211, 252, 0.75)';
    ctx.font = 'italic ' + (mapZoom === 'WORLD' ? '15px' : '18px') + ' sans-serif';
    SEAS.forEach((s) => {
      const sx = toPxX(s.x);
      const sy = toPxY(s.y);
      if (sx >= -100 && sx <= W + 100 && sy >= -50 && sy <= H + 50) {
        ctx.fillText(isEn ? s.name_en : s.name_fr, sx, sy);
      }
    });

    // Fond des continents
    CONTINENTS.forEach((c) => {
      ctx.beginPath();
      c.poly.forEach((pt, idx) => {
        const px = toPxX(pt[0]);
        const py = toPxY(pt[1]);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Toutes les provinces (100% affichées sans coupure)
    visibleMapProvs.forEach((p) => {
      const ownerInfo = ownedProvMap[p.name];
      const isSel = !ownerInfo && selectedProvs.includes(p.name);
      const px = toPxX(p.x);
      const py = toPxY(p.y);
      const pw = Math.max(1.5, p.w * scaleX);
      const ph = Math.max(1.5, p.h * scaleY);

      ctx.fillStyle = ownerInfo ? ownerInfo.color : (isSel ? '#f43f5e' : p.color);
      ctx.fillRect(px, py, pw, ph);

      ctx.strokeStyle = (ownerInfo || isSel) ? '#ffffff' : 'rgba(15, 23, 42, 0.65)';
      ctx.lineWidth = (ownerInfo || isSel) ? 1.2 : 0.5;
      ctx.strokeRect(px, py, pw, ph);
    });

    // Surbrillance au survol
    if (hoveredProv) {
      const px = toPxX(hoveredProv.x);
      const py = toPxY(hoveredProv.y);
      const pw = Math.max(3, hoveredProv.w * scaleX);
      const ph = Math.max(3, hoveredProv.h * scaleY);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, pw, ph);
    }

    // Capitales des pays
    countryCapitals.forEach((cap) => {
      const cx = toPxX(cap.x);
      const cy = toPxY(cap.y);
      if (cx < 0 || cx > W || cy < 0 || cy > H) return;

      ctx.beginPath();
      ctx.arc(cx, cy, mapZoom === 'WORLD' ? 5 : 6, 0, Math.PI * 2);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = 'bold ' + (mapZoom === 'WORLD' ? '13px' : '15px') + ' sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3;
      ctx.strokeText('★ ' + cap.capitalName, cx, cy - 9);
      ctx.fillStyle = '#fef08a';
      ctx.fillText('★ ' + cap.capitalName, cx, cy - 9);
    });
  }, [visibleMapProvs, ownedProvMap, selectedProvs, countryCapitals, zoomBox, mapZoom, isEn, hoveredProv]);

  const findProvAtEvent = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * zoomBox.w + zoomBox.x;
    const clickY = ((e.clientY - rect.top) / rect.height) * zoomBox.h + zoomBox.y;
    for (let i = visibleMapProvs.length - 1; i >= 0; i--) {
      const p = visibleMapProvs[i];
      if (clickX >= p.x && clickX <= p.x + p.w && clickY >= p.y && clickY <= p.y + p.h) {
        return p;
      }
    }
    return null;
  };

  const handleCanvasClick = (e) => {
    const p = findProvAtEvent(e);
    if (p) toggleProvince(p.name);
  };

  const handleCanvasMove = (e) => {
    const p = findProvAtEvent(e);
    setHoveredProv(p);
  };

  const hoverOwner = hoveredProv ? ownedProvMap[hoveredProv.name] : null;

  return h('div', null,
    h('h2', null, (isEn ? 'Geopolitical Map (' : 'Carte Géopolitique (') + allProvinces.length + (isEn ? ' Provinces, Capitals & Seas)' : ' Provinces, Capitales & Mers)')),
    h('div', { style: box },
      isEn
        ? 'All provinces are now visible globally! Click a continent to zoom in, then click free provinces to add them to your country request. '
        : 'Toutes les provinces du monde sont désormais visibles en même temps ! Cliquez sur un continent pour zoomer, puis cliquez sur des provinces libres pour les ajouter à votre demande. ',
      h('strong', { style: { color: '#4ade80' } }, (isEn ? 'Current selection: ' : 'Sélection actuelle : ') + selectedProvs.length + ' province(s)')
    ),
    countries.length > 0 && h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' } },
      countries.map((c, idx) => {
        const col = c.color || COUNTRY_COLORS[idx % COUNTRY_COLORS.length];
        return h('span', { key: c.name + 'leg' + idx, style: { background: '#0f172a', border: '1px solid #334155', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' } },
          h('span', { style: { width: '12px', height: '12px', borderRadius: '3px', background: col, display: 'inline-block' } }),
          h('strong', null, c.name),
          ' (' + (c.capital || 'Capitale') + ' • ' + (c.provinces?.length || 0) + ' prov.)'
        );
      })
    ),
    h('div', { style: { marginBottom: '10px' } },
      ['WORLD', 'Europa', 'Ameria Nord', 'Ameria Sud', 'Afriqua', 'Asiana', 'Oceania'].map((z) =>
        h('button', { key: z, onClick: () => setMapZoom(z), style: btn(mapZoom === z ? '#0284c7' : '#334155') }, continentZoomLabels[z])
      )
    ),
    h('input', { placeholder: isEn ? 'Filter province by name, code or country (e.g. EU-0120)...' : 'Filtrer une province par nom, code ou pays (ex: EU-0120)...', value: provSearch, onChange: (e) => setProvSearch(e.target.value), style: inp }),
    h('div', { style: { minHeight: '24px', fontSize: '13px', marginBottom: '6px', color: '#38bdf8' } },
      hoveredProv
        ? (isEn
            ? ('📍 ' + hoveredProv.name_en + ' (' + hoveredProv.id + ') — ' + (hoverOwner ? ('Owned by ' + hoverOwner.countryName) : 'Free province (Click to claim)'))
            : ('📍 ' + hoveredProv.name + ' (' + hoveredProv.id + ') — ' + (hoverOwner ? ('Appartient à ' + hoverOwner.countryName) : 'Province libre (Cliquer pour sélectionner)')))
        : (isEn ? 'Hover over the map to inspect any province...' : 'Survolez la carte avec votre souris pour inspecter une province...')
    ),
    h('canvas', {
      ref: canvasRef,
      width: 1200,
      height: 620,
      onClick: handleCanvasClick,
      onMouseMove: handleCanvasMove,
      onMouseLeave: () => setHoveredProv(null),
      style: { width: '100%', height: '460px', borderRadius: '8px', border: '2px solid #38bdf8', display: 'block', marginBottom: '12px', cursor: hoveredProv && !hoverOwner ? 'pointer' : 'default' }
    }),
    selectedProvs.length > 0 && h('div', { style: { ...box, borderColor: '#f43f5e' } },
      h('strong', null, (isEn ? 'Selected provinces (' : 'Provinces choisies (') + selectedProvs.length + ') : '),
      selectedProvs.join(', '),
      h('div', { style: { marginTop: '8px' } },
        h('button', { onClick: () => setTab('accueil'), style: btn('#16a34a') }, isEn ? 'Confirm these provinces in my request ➔' : 'Valider ces provinces dans ma demande ➔')
      )
    )
  );
}
