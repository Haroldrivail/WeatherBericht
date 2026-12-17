import type { Route } from './+types/home';
import { WeatherDashboard } from '../views/WeatherDashboard';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'Weather Dashboard | WeatherBericht' },
    {
      name: 'description',
      content: 'Live weather conditions, 12-hour outlook, and 7-day forecast for any city.',
    },
  ];
}

export default function Home() {
  return <WeatherDashboard />;
}
