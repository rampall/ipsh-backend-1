import http from 'bare-http1'
import { handleIpshRequest } from './ipsh'

// Parse URL into components
function parseURL(urlString) {
    const match = urlString.match(/^(https?:)\/\/([^/:]+)(:\d+)?(.*)$/)
    if (!match) throw new Error('Invalid URL: ' + urlString)

    return {
        protocol: match[1],
        hostname: match[2],
        port: match[3] ? parseInt(match[3].slice(1)) : (match[1] === 'https:' ? 443 : 80),
        path: match[4] || '/'
    }
}

// Proxy request to target
function proxyRequest(clientReq, clientRes, targetUrl, reqPath) {
    const target = parseURL(targetUrl)
    const fullPath = reqPath

    console.log(`${clientReq.method == 'GET' ? '📥' : '🔀'} Proxying ${clientReq.method} ${reqPath} to ${targetUrl}`)

    const proxyReqOptions = {
        hostname: target.hostname,
        port: target.port,
        path: fullPath,
        method: clientReq.method,
        headers: {
            ...clientReq.headers,
            host: target.hostname
        }
    }

    const proxyReq = http.request(proxyReqOptions, (proxyRes) => {
        // Forward status and headers
        clientRes.statusCode = proxyRes.statusCode
        Object.keys(proxyRes.headers).forEach(key => {
            clientRes.setHeader(key, proxyRes.headers[key])
        })

        // Stream response back
        proxyRes.on('data', chunk => clientRes.write(chunk))
        proxyRes.on('end', () => clientRes.end())
    })

    proxyReq.on('error', (err) => {
        const host = proxyReq.getHeader('host')
        const path = proxyReq.path
        console.error('⚠️ Proxy error:', `${err.message} ${path}`)
        // console.error({ err })
        clientRes.statusCode = 502
        clientRes.setHeader('Content-Type', 'application/json')
        const body = JSON.stringify({ error: 'Bad Gateway', message: err.message })
        clientRes.setHeader('Content-Length', Buffer.byteLength(body))
        clientRes.write(body)
        clientRes.end()
    })

    // Forward request body
    clientReq.on('data', chunk => proxyReq.write(chunk))
    clientReq.on('end', () => proxyReq.end())
    clientReq.on('error', (err) => {
        console.error('Client request error:', err.message)
        proxyReq.destroy()
    })
}

// Main request handler factory
export function createRequestHandler(ipfsGatewayUrl, beeApiEndpoint) {
    return function handleRequest(req, res) {
        const { method, url } = req
        // console.log({ url })

        // Determine target based on path
        let target
        if (url.startsWith('/ipsh/')) {
            handleIpshRequest(req, res, method, url);
        } else {
            if (url.startsWith('/ipfs/') || url.startsWith('/ipns/') || url.startsWith('/api/v0/')) {
                target = ipfsGatewayUrl
            } else {
                target = beeApiEndpoint
            }
            // Proxy the request
            proxyRequest(req, res, target, url)
        }
    }
}
