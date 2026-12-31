/** @type {import('next').NextConfig} */

const path = require('path')

const withPWA = require('next-pwa')({
  dest: "public",
  //register: true,
  //skipWaiting: true,
})

const nextConfig = withPWA({
  reactStrictMode: true,
  env: {
    // Some hosts only allow names like SERVER_URL, so both spellings work
    ServerId: process.env.SERVER_ID || process.env.ServerId,
    ServerUrl: process.env.SERVER_URL || process.env.ServerUrl
  },
})

module.exports = nextConfig
