import { useEffect, useState, type MutableRefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { Compass, X } from 'lucide-react';
import type * as THREE from 'three';
import { PORTAL_PLACEMENTS } from '../world/portals';
import { DISTRICTS, type DistrictId } from '../world/districts';
import { getExperienceBySlug } from '../experiences/registry';
import { useProgressStore } from '../stores/useProgressStore';

const MAP_SIZE = 440;
const WORLD_SPAN = 42; // -21 .. +21

function toMapCoord(v: number): number {
  return ((v + WORLD_SPAN / 2) / WORLD_SPAN) * MAP_SIZE;
}

export function WorldMapModal({
  open,
  lumiPosRef,
  onClose,
  onSelectDistrict,
  onSelectPortal,
  onTeleportLumi,
}: {
  open: boolean;
  lumiPosRef: MutableRefObject<THREE.Vector3>;
  onClose: () => void;
  onSelectDistrict: (id: DistrictId) => void;
  onSelectPortal: (slug: string) => void;
  onTeleportLumi: (x: number, z: number) => void;
}) {
  const { t } = useTranslation();
  const records = useProgressStore((s) => s.records);
  const [lumiPos, setLumiPos] = useState({ x: 0, z: 5.2 });

  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => {
      setLumiPos({ x: lumiPosRef.current.x, z: lumiPosRef.current.z });
    }, 120);
    return () => window.clearInterval(id);
  }, [open, lumiPosRef]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const districtLabels: Array<{ id: Exclude<DistrictId, 'overview'>; x: number; z: number }> = [
    { id: 'starshine-plaza', x: 0, z: 0 },
    { id: 'toymakers-district', x: -10.5, z: 3.5 },
    { id: 'frosty-forest', x: -11.5, z: -6.5 },
    { id: 'snow-adventure-park', x: 10.5, z: 2.5 },
    { id: 'aurora-lake', x: 7, z: 9.8 },
    { id: 'santas-mountain', x: 0, z: -13 },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040e16]/80 p-4 backdrop-blur-lg"
      role="dialog"
      aria-label={t('world.map.title')}
    >
      <div className="glass-panel flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-amber-300" />
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                {t('world.map.title')}
              </h2>
              <p className="text-xs text-slate-400">{t('world.map.subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('world.close')}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-[1fr_240px]">
          <div className="flex items-center justify-center rounded-2xl border border-white/10 bg-[#061826] p-3">
            <svg
              viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
              className="h-auto w-full max-w-[440px] select-none"
              aria-label={t('world.map.title')}
            >
              {/* Island base */}
              <circle
                cx={MAP_SIZE / 2}
                cy={MAP_SIZE / 2}
                r={MAP_SIZE * 0.48}
                fill="#0f293b"
                stroke="#38bdf8"
                strokeOpacity="0.25"
                strokeWidth="2"
              />
              {/* Aurora Lake */}
              <circle
                cx={toMapCoord(6.8)}
                cy={toMapCoord(8.6)}
                r={48}
                fill="#0d9488"
                fillOpacity="0.45"
                stroke="#5eead4"
                strokeWidth="1.5"
              />
              {/* Santa's Mountain */}
              <ellipse
                cx={toMapCoord(0)}
                cy={toMapCoord(-13.8)}
                rx={118}
                ry={44}
                fill="#334155"
                fillOpacity="0.7"
              />
              {/* Plaza center */}
              <circle
                cx={toMapCoord(0)}
                cy={toMapCoord(0)}
                r={56}
                fill="#1e3a4c"
                stroke="#fbbf24"
                strokeOpacity="0.45"
                strokeDasharray="4 4"
              />

              {/* District labels */}
              {districtLabels.map((d) => (
                <text
                  key={d.id}
                  x={toMapCoord(d.x)}
                  y={toMapCoord(d.z) - 10}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="10"
                  fontWeight="600"
                  className="cursor-pointer opacity-80 hover:opacity-100"
                  onClick={() => {
                    onSelectDistrict(d.id);
                    onClose();
                  }}
                >
                  {t(`world.districts.${d.id}.name`)}
                </text>
              ))}

              {/* 24 Portal Pins */}
              {PORTAL_PLACEMENTS.map((p) => {
                const manifest = getExperienceBySlug(p.slug);
                const completed = Boolean(records[p.slug]?.completed);
                const cx = toMapCoord(p.position[0]);
                const cy = toMapCoord(p.position[2]);
                return (
                  <g
                    key={p.slug}
                    className="cursor-pointer"
                    onClick={() => {
                      onTeleportLumi(p.position[0] * 0.85, p.position[2] * 0.85);
                      onSelectPortal(p.slug);
                      onClose();
                    }}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={9}
                      fill={completed ? '#10b981' : (manifest?.accentColor ?? '#fcd34d')}
                      fillOpacity="0.88"
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <text
                      x={cx}
                      y={cy + 3.2}
                      textAnchor="middle"
                      fill="#04101a"
                      fontSize="8"
                      fontWeight="700"
                    >
                      {p.day}
                    </text>
                  </g>
                );
              })}

              {/* Lumi live position marker */}
              <g transform={`translate(${toMapCoord(lumiPos.x)}, ${toMapCoord(lumiPos.z)})`}>
                <circle r="11" fill="#f59e0b" fillOpacity="0.28" />
                <circle r="6" fill="#fef08a" stroke="#0f172a" strokeWidth="2" />
              </g>
            </svg>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
              {t('world.map.jumpDistrict')}
            </p>
            {DISTRICTS.filter((d) => d.id !== 'overview').map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  onSelectDistrict(d.id);
                  onClose();
                }}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs font-medium text-slate-100 transition hover:border-amber-300/40 hover:bg-white/10"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: d.accentColor }}
                />
                {t(`world.districts.${d.id}.name`)}
              </button>
            ))}

            <div className="mt-auto rounded-xl border border-white/10 bg-black/25 p-3 text-[11px] text-slate-300">
              <p className="font-semibold text-amber-200">{t('world.map.legendLumi')}</p>
              <p className="mt-1">{t('world.map.legendPortal')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
