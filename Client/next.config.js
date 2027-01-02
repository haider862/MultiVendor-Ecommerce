/** @type {import('next').NextConfig} */

const path = require('path')

const withPWA = require('next-pwa')({
  dest: "public",
  //register: true,
  //skipWaiting: true,
})

// Some hosts only allow names like SERVER_URL, so both spellings work
const serverUrl = process.env.SERVER_URL || process.env.ServerUrl
// The address of the files is the same one without /api at the end
const serverId = process.env.SERVER_ID || process.env.ServerId || (serverUrl || '').replace(/\/api\/?$/, '')

const nextConfig = withPWA({
  reactStrictMode: true,
  // Shared hosting gives the account only a few processes: build with one worker
  experimental: {
    cpus: 1,
  },
  env: {
    ServerId: serverId,
    ServerUrl: serverUrl
  },
  async rewrites() {
    return [
      { source: '/sitemap.xml', destination: '/api/sitemap' }
    ]
  },
})

module.exports = nextConfig