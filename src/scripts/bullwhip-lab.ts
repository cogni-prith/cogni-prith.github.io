import { DEFAULTS, simulate, type BullwhipConfig } from '~/lib/bullwhip';
import { chartRows, ratioLabel } from '~/lib/bullwhip-chart';

export function initBullwhipLab(root: HTMLElement): void {
  const form = root.querySelector('form');
  if (!form) return;
  const cfg: BullwhipConfig = { ...DEFAULTS };
  const series = [...root.querySelectorAll<SVGPolylineElement>('[data-series]')];
  const ratios = [...root.querySelectorAll<SVGTextElement>('[data-ratio]')];
  const summary = root.querySelector<HTMLElement>('[data-summary]');
  let pending = 0;

  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

  function read(): void {
    cfg.leadTime = Number(input('leadTime').value);
    cfg.alpha = Number(input('alpha').value);
    cfg.demandSd = Number(input('demandSd').value);
    cfg.shock = Number(input('shock').value);
    cfg.shareDemand = input('shareDemand').checked;
    const text: Record<string, string> = {
      leadTime: `${cfg.leadTime} ${cfg.leadTime === 1 ? 'week' : 'weeks'}`,
      alpha: cfg.alpha.toFixed(2),
      demandSd: `±${cfg.demandSd} units`,
      shock: cfg.shock ? `+${Math.round(cfg.shock * 100)}%` : 'none',
    };
    for (const [k, v] of Object.entries(text)) {
      const out = form!.querySelector(`[data-out="${k}"]`);
      if (out) out.textContent = v;
    }
  }

  function render(): void {
    const result = simulate(cfg);
    chartRows(result).forEach((r, i) => series[i]?.setAttribute('points', r.points));
    result.ratios.forEach((r, i) => {
      if (ratios[i]) ratios[i].textContent = ratioLabel(r);
    });
    if (summary) summary.textContent = `With these settings the factory's orders vary ${ratioLabel(result.ratios[3])} as much as customer demand.`;
  }

  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', () => {
    read();
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(render);
  });
  root.querySelector('[data-reseed]')?.addEventListener('click', () => {
    cfg.seed++;
    render();
  });
  root.querySelector('[data-reset]')?.addEventListener('click', () => {
    form.reset();
    cfg.seed = DEFAULTS.seed;
    read();
    render();
  });

  read();
}
