export function createSchemaEnsurer(run: () => Promise<void>) {
  let ready: Promise<void> | null = null;

  return () => {
    if (!ready) {
      ready = run().catch((error) => {
        ready = null;
        throw error;
      });
    }
    return ready;
  };
}
