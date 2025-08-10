import { formatDistanceToNowStrict } from 'date-fns';

export const parseNumber = (value: string): number =>
  parseFloat(value.replace(/,/g, '')) || 0;

export const formatNumber = (
  value: number,
  minimumFractionDigits = 1,
  maximumFractionDigits = 1
) => {
  return value
    .toLocaleString(undefined, { minimumFractionDigits, maximumFractionDigits })
    .replace(/\.0$/, '');
};

export const getFontSize = (value: string | number): string => {
  const length = value.toString().replace(/[^0-9]/g, '').length;
  if (length > 12) return '0.8rem';
  if (length > 9) return '0.9rem';
  if (length > 6) return '1rem';
  return '1rem';
};

export const formatCompactNumber = (value: number): string =>
  new Intl.NumberFormat(undefined, {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value);

export const formatDistanceShort = (date: Date): string => {
  const str = formatDistanceToNowStrict(date, { roundingMethod: 'floor' });
  const [value, unit] = str.split(' ');
  const map: Record<string, string> = {
    second: 's',
    seconds: 's',
    minute: 'm',
    minutes: 'm',
    hour: 'h',
    hours: 'h',
    day: 'd',
    days: 'd',
    month: 'mo',
    months: 'mo',
    year: 'y',
    years: 'y'
  };
  return `${value}${map[unit] ?? unit}`;
};
