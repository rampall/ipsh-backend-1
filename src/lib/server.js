// Simple reverse proxy for IPFS Gateway and Bee API using bare-http1
// const http = require('bare-http1')
// const process = require('bare-process')

import http from 'bare-http1'
import process from 'bare-process'
import { createRequestHandler } from './proxy'
import { IPFS_GATEWAY_URL, BEE_API_ENDPOINT, PORT, IPFS_CIDS } from '../config'

export function initServer(store, drive) {
    // console.log({ store, drive })
    // Create request handler with configuration
    const handleRequest = createRequestHandler(IPFS_GATEWAY_URL, BEE_API_ENDPOINT)

    // Create and start server
    const server = http.createServer(handleRequest)

    server.listen(PORT, () => {
        console.log('🚀 Inter Planetary Swarm Hive')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log(`🌐 Listening on: http://localhost:${PORT}`)
        IPFS_CIDS.map((cid, i) => console.log(` ⚡ IPFS CID ${i + 1}: http://localhost:${PORT}/ipfs/${cid}`))
        console.log('')
        console.log('🔀 Routing:')
        console.log(` ➡️ /ipfs/*   → ${IPFS_GATEWAY_URL}`)
        console.log(` ➡️ /ipns/*   → ${IPFS_GATEWAY_URL}`)
        console.log(` ➡️ /api/v0/* → ${IPFS_GATEWAY_URL}`)
        console.log(` ➡️ /*        → ${BEE_API_ENDPOINT}`)
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    })

    // Graceful shutdown
    process.on('SIGINT', () => {
        // console.log({ store, drive })
        console.log('\n\nShutting down server...')
        server.close(() => {
            console.log('1/3 Server closed')
        })
        // console.log('\n\nShutting down drive...')
        drive.close().then(() => {
            console.log('2/3 Drive closed');
            // console.log('\n\nShutting down store...');
            store.close().then(() => {
                console.log('3/3 Store closed');
                process.exit(0);
            })
        })
    })
}
