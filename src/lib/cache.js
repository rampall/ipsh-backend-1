import Hyperdrive from 'hyperdrive'
import Corestore from 'corestore'

const cacheStoragePath = './.ipshcache'

export async function initCache() {
    const store = new Corestore(cacheStoragePath);
    const drive = new Hyperdrive(store);
    await drive.ready();
    // const core = store.get({ name: 'ipsh' })
    // const drive = store.get({ name: 'yo' })
    return { store, drive };
}