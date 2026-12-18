import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import { getWmoInfo } from '../utils/weatherUtils';

interface WeatherIconProps {
  code: number;
  isDay?: boolean;
  className?: string;
}

export function WeatherIcon({ code, isDay = true, className = 'w-6 h-6' }: WeatherIconProps) {
  const { category } = getWmoInfo(code);

  switch (category) {
    case 'clear':
      return isDay ? (
        <Sun className={`${className} text-[var(--signal)]`} aria-hidden="true" />
      ) : (
        <Moon className={`${className} text-[var(--accent)]`} aria-hidden="true" />
      );
    case 'partly-cloudy':
      return isDay ? (
        <CloudSun className={`${className} text-[var(--signal)]`} aria-hidden="true" />
      ) : (
        <CloudMoon className={`${className} text-[var(--accent)]`} aria-hidden="true" />
      );
    case 'cloudy':
      return <Cloud className={`${className} text-[var(--ink-muted)]`} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={`${className} text-[var(--ink-muted)]`} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-[var(--accent)]`} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={`${className} text-[var(--accent)]`} aria-hidden="true" />;
    case 'snow':
      return <CloudSnow className={`${className} text-[var(--accent)]`} aria-hidden="true" />;
    case 'thunder':
      return <CloudLightning className={`${className} text-[var(--danger)]`} aria-hidden="true" />;
    default:
      return <Cloud className={`${className} text-[var(--ink-muted)]`} aria-hidden="true" />;
  }
}
