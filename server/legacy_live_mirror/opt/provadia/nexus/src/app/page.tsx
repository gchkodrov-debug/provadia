import { NexusApp } from '@/components/NexusApp';

/**
 * NEXUS is a single continuous environment, not a document — there is exactly
 * one route. Future modules mount *inside* the spatial scene rather than at new
 * URLs, so this page stays a one-line handoff to the application root.
 */
export default function Page() {
  return <NexusApp />;
}
