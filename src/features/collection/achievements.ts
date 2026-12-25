import { EXPERIENCES } from '../../experiences/registry';
import type { ExperienceProgress } from '../../sdk/types';

export interface AchievementBadge {
  id: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  goal: number;
}

export function computeAchievements(
  records: Record<string, ExperienceProgress>,
): AchievementBadge[] {
  const visitedCount = EXPERIENCES.filter((e) => records[e.slug]?.visited).length;
  const completedCount = EXPERIENCES.filter((e) => records[e.slug]?.completed).length;
  const creativeDone = EXPERIENCES.filter(
    (e) => e.category === 'creative' && records[e.slug]?.completed,
  ).length;
  const arcadeDone = EXPERIENCES.filter(
    (e) => e.category === 'arcade' && records[e.slug]?.completed,
  ).length;

  return [
    { id: 'first-spark', icon: '✨', unlocked: completedCount >= 1, progress: Math.min(completedCount, 1), goal: 1 },
    { id: 'explorer', icon: '🧭', unlocked: visitedCount >= 5, progress: Math.min(visitedCount, 5), goal: 5 },
    { id: 'winter-artist', icon: '🎨', unlocked: creativeDone >= 3, progress: Math.min(creativeDone, 3), goal: 3 },
    { id: 'arcade-star', icon: '🏆', unlocked: arcadeDone >= 3, progress: Math.min(arcadeDone, 3), goal: 3 },
    { id: 'star-collector', icon: '⭐', unlocked: completedCount >= 10, progress: Math.min(completedCount, 10), goal: 10 },
    { id: 'legend', icon: '🎄', unlocked: completedCount >= 24, progress: completedCount, goal: 24 },
  ];
}

export function exportCompletionCertificatePng({
  displayName,
  completedCount,
  starsCount,
  language,
}: {
  displayName: string;
  completedCount: number;
  starsCount: number;
  language: 'en' | 'vi';
}): boolean {
  const w = 1200;
  const h = 800;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#05131f');
  grad.addColorStop(0.5, '#0b2b3d');
  grad.addColorStop(1, '#17112b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, w - 84, h - 84);
  ctx.strokeStyle = 'rgba(252,211,77,0.4)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(58, 58, w - 116, h - 116);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fcd34d';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText('CHRISTMASVERSE 2026', w / 2, 138);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 44px Georgia, serif';
  ctx.fillText(
    language === 'vi' ? 'Chứng Nhận Khám Phá' : 'Certificate of Wonder',
    w / 2,
    220,
  );

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 22px system-ui, sans-serif';
  ctx.fillText(
    language === 'vi' ? 'Trao tặng cho nhà thám hiểm' : 'Awarded to winter explorer',
    w / 2,
    310,
  );

  ctx.fillStyle = '#fde047';
  ctx.font = '700 48px Georgia, serif';
  ctx.fillText(displayName || 'Winter Explorer', w / 2, 390);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 24px system-ui, sans-serif';
  ctx.fillText(
    language === 'vi'
      ? `Đã hoàn thành ${completedCount}/24 trải nghiệm · Thu thập ${starsCount} Ngôi Sao Phép Thuật`
      : `Completed ${completedCount}/24 experiences · Collected ${starsCount} Magical Stars`,
    w / 2,
    490,
  );

  ctx.fillStyle = '#5eead4';
  ctx.font = 'italic 500 22px Georgia, serif';
  ctx.fillText('Merry Christmas 2026 · Happy New Year 2027', w / 2, 600);

  ctx.fillStyle = 'rgba(203,213,225,0.65)';
  ctx.font = '500 16px system-ui, sans-serif';
  ctx.fillText(new Date().toLocaleDateString(), w / 2, 675);

  try {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'christmasverse-2026-certificate.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}
