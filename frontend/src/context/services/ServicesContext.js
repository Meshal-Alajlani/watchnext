import { createContext, useContext } from 'react';

export const ServicesContext = createContext(null);

/**
 * The injected services. Components ask for what they need here instead of creating it,
 * so they never depend on a concrete class.
 * @returns {{auth: import('../../services/auth/AuthService.js').AuthService, api: import('../../services/api/MovieApi.js').MovieApi,
 *   cache: import('../../services/cache/QueryCache.js').QueryCache, memory: import('../../services/memory/PageMemory.js').PageMemory,
 *   device: import('../../services/memory/DeviceMemory.js').DeviceMemory, moments: import('../../services/events/Moments.js').Moments,
 *   tally: import('../../services/events/Tally.js').Tally,
 *   speed: import('../../services/memory/Speed.js').Speed, themes: import('../../themes/ThemeSwitch.js').ThemeSwitch}}
 */
export function useServices() {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices must be used inside <ServicesProvider>.');
  return services;
}
