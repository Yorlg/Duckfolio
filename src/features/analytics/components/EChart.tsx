'use client';

import { useEffect, useRef } from 'react';
import type { ECharts, EChartsOption } from 'echarts';

export function EChart({
  className,
  option,
}: {
  className: string;
  option: EChartsOption;
}) {
  const container = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ECharts | null>(null);
  const latestOption = useRef(option);

  useEffect(() => {
    latestOption.current = option;
    chartRef.current?.setOption(option, { notMerge: true });
  }, [option]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    let cancelled = false;
    let observer: ResizeObserver | undefined;
    void import('echarts').then(({ init }) => {
      if (cancelled) return;
      const chart = init(element, null, { renderer: 'svg' });
      chartRef.current = chart;
      chart.setOption(latestOption.current);
      observer = new ResizeObserver(() => chart.resize());
      observer.observe(element);
    });
    return () => {
      cancelled = true;
      observer?.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, []);

  return <div className={className} ref={container} />;
}
