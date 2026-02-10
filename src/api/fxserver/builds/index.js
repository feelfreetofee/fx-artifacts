/** @import {BunRequest} from 'bun' */

import * as Builds from '../../../database/fxserver/builds'

import {platforms, getBuildURL} from './scrapper'

export default {
    '/fxserver/build/:platform/latest': {
        /**
         * @param {Bun.BunRequest} request
        */
        GET(request) {
            const {platform: platformName} = request.params

            const platform = platforms[platformName]

            if (!platform)
                return new Response(undefined, {status: 404})

            const build = Builds.getLatest(platformName)

            if (!build)
                return new Response(undefined, {status: 404})

            return Response.json(build, {
                headers: {
                    'access-control-allow-origin': '*'
                }
            })
        }
    },
    '/fxserver/build/:platform/latest/download': {
        /**
         * @param {Bun.BunRequest} request
        */
        async GET(request) {
            const {platform: platformName} = request.params

            const platform = platforms[platformName]

            if (!platform)
                return new Response(undefined, {status: 404})

            const build = Builds.getLatest(platformName)

            if (!build)
                return new Response(undefined, {status: 404})

            return Response.redirect(getBuildURL(platform, build.version, build.hash))
        }
    },
    '/fxserver/build/:platform/:version': {
        /**
         * @param {Bun.BunRequest} request
        */
        GET(request) {
            const {platform: platformName, version} = request.params

            const platform = platforms[platformName]

            if (!platform)
                return new Response(undefined, {status: 404})

            const build = Builds.get(platformName, version)

            if (!build)
                return new Response(undefined, {status: 404})

            return Response.json(build, {
                headers: {
                    'access-control-allow-origin': '*'
                }
            })
        }
    },
    '/fxserver/build/:platform/:version/download': {
        /**
         * @param {Bun.BunRequest} request
        */
        async GET(request) {
            const {platform: platformName, version} = request.params

            const platform = platforms[platformName]

            if (!platform)
                return new Response(undefined, {status: 404})

            const build = Builds.get(platformName, version)

            if (!build)
                return new Response(undefined, {status: 404})

            return Response.redirect(getBuildURL(platform, version, build.hash))
        }
    },
    '/fxserver/builds/:platform': {
         /**
         * @param {BunRequest} request
         */
        GET(request) {
            const {platform: platformName} = request.params

            const platform = platforms[platformName]

            if (!platform)
                return new Response(undefined, {status: 404})

            const url = new URL(request.url)

            const params = new URLSearchParams(url.search)

            const limit = parseInt(params.get('limit')) || 100

            if (limit < 0 || limit > 100)
                return new Response(undefined, {status: 400})

            const after = params.get('after')

            if (after)
                return Response.json(Builds.getAfter(platformName, after, limit), {
                    headers: {
                        'access-control-allow-origin': '*'
                    }
                })

            const before = params.get('before')

            if (before)
                return Response.json(Builds.getBefore(platformName, before, limit), {
                    headers: {
                        'access-control-allow-origin': '*'
                    }
                })

            return Response.json(Builds.all(platformName, limit), {
                headers: {
                    'access-control-allow-origin': '*'
                }
            })
        }
    }
}