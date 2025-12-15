import { initServer } from './src/lib/server'
import { initCache } from './src/lib/cache'

async function init() {
    const { store, drive } = await initCache();
    initServer(store, drive);
}

init();