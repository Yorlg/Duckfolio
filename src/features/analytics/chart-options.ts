import type { EChartsOption } from 'echarts';

export function createMonthlyChartOption(
  monthlyPosts: Array<{ count: number; label: string }>,
  t: (source: string, params?: Record<string, string | number>) => string,
): EChartsOption {
  return {
    animation: false,
    color: ['#121212'],
    grid: {
      bottom: 24,
      left: 28,
      right: 12,
      top: 24,
    },
    tooltip: {
      borderWidth: 0,
      formatter: t('nameCountPosts', { name: '{b}', count: '{c}' }),
      trigger: 'axis',
    },
    xAxis: {
      axisLine: { lineStyle: { color: 'rgba(18,18,18,0.12)' } },
      axisTick: { show: false },
      data: monthlyPosts.map((item) => item.label),
      type: 'category',
    },
    yAxis: {
      axisLabel: { color: 'rgba(18,18,18,0.45)' },
      minInterval: 1,
      splitLine: { lineStyle: { color: 'rgba(18,18,18,0.08)' } },
      type: 'value',
    },
    series: [
      {
        barMaxWidth: 42,
        data: monthlyPosts.map((item) => item.count),
        itemStyle: {
          borderRadius: [8, 8, 2, 2],
        },
        type: 'bar',
      },
    ],
  };
}

export function createStatusChartOption(
  publicPosts: number,
  draftPosts: number,
  t: (source: string, params?: Record<string, string | number>) => string,
): EChartsOption {
  const total = publicPosts + draftPosts;

  return {
    animation: false,
    legend: {
      top: '5%',
      left: 'center',
    },
    series: [
      {
        name: t('postStatus'),
        type: 'pie',
        radius: ['30%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 15,
            fontWeight: 'bold',
          },
        },
        labelLine: {
          show: false,
        },
        data: total
          ? [
              { name: t('public'), value: publicPosts },
              { name: t('draft'), value: draftPosts },
            ]
          : [{ name: t('noPosts'), value: 1 }],
      },
    ],
    tooltip: {
      formatter: total
        ? t('nameCountPostsPercentage', {
            count: '{c}',
            name: '{b}',
            percentage: '{d}',
          })
        : t('noPosts'),
      trigger: 'item',
    },
  };
}
