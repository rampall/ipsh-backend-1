import process from 'bare-process'
// Configuration
export const IPFS_GATEWAY_URL = process.env.IPFS_GATEWAY_URL || 'https://ipfs.io'
export const BEE_API_ENDPOINT = process.env.BEE_API_ENDPOINT || 'http://localhost:1633'
export const PORT = process.env.PORT || 3000
export const IPFS_CIDS = [
    'QmeLfg6oZdkvtMyEBzoF4ZSPThBaLhYRQwuZ6rwXWC4Qsn',
    'bafybeidsjptidvb6wf6benznq2pxgnt5iyksgtecpmjoimlmswhtx2u5ua'
]