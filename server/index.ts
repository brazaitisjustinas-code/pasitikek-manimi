import path from 'node:path';
import { openStore } from './store.ts';
import { createApp } from './app.ts';
const store = await openStore(); const port = Number(process.env.PORT ?? 3000);
if (!process.env.MOKYTOJO_KODAS) console.warn('Dėmesio: MOKYTOJO_KODAS nenustatytas – žaidimą sukurti gali bet kas, žinantis svetainės adresą.');
const { server, close } = await createApp(store, { teacherCode: process.env.MOKYTOJO_KODAS || undefined, staticDir: path.resolve('dist') });
server.listen(port, () => console.log(`„Pasitikėk manimi“ veikia: http://localhost:${port} (saugykla: ${store.kind})`));
for (const sig of ['SIGTERM', 'SIGINT'] as const) process.once(sig, () => { void close().finally(() => process.exit(0)); });
