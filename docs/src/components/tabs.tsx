import type { ComponentProps } from 'react';
import { Tab as FumadocsTab } from 'fumadocs-ui/components/tabs';

export { Tabs } from 'fumadocs-ui/components/tabs';

// Conserva las pestañas inactivas en el HTML para que los buscadores las indexen.
export function Tab(props: ComponentProps<typeof FumadocsTab>) {
  return <FumadocsTab keepMounted {...props} />;
}
