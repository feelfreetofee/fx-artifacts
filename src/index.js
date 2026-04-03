import Bun from 'bun'

import * as Database from './database'

import * as Scraper from './scraper'

const limit_max = 100

const error_messages = {
    platform_unknown: 'unknown platform',
    build_unknown: 'unknown build',
    limit_min: 'limit has to be at least 1',
    limit_max: `limit has to be at most ${limit_max}`
}

const headers = {
    'access-control-allow-origin': '*'
}

Bun.serve({
    routes: {
        '/fxserver/build/:platform/latest': {
            /**
             * @param {Bun.BunRequest} request
            */
            GET(request) {
                const {platform: platformName} = request.params

                const platform = Scraper.platforms[platformName]

                if (!platform)
                    return new Response(error_messages.platform_unknown, {status: 404})

                const build = Database.latest(platformName)

                if (!build)
                    return new Response(error_messages.build_unknown, {status: 404})

                return Response.json(build, {headers})
            }
        },
        '/fxserver/build/:platform/latest/download': {
            /**
             * @param {Bun.BunRequest} request
            */
            GET(request) {
                const {platform: platformName} = request.params

                const platform = Scraper.platforms[platformName]

                if (!platform)
                    return new Response(error_messages.platform_unknown, {status: 404})

                const build = Database.latest(platformName)

                if (!build)
                    return new Response(error_messages.build_unknown, {status: 404})
    
                return Response.redirect(Scraper.getBuildURL(platform, build.version, build.hash))
            }
        },
        '/fxserver/build/:platform/:version': {
            /**
             * @param {Bun.BunRequest} request
            */
            GET(request) {
                const {platform: platformName, version} = request.params
    
                const platform = Scraper.platforms[platformName]

                if (!platform)
                    return new Response(error_messages.platform_unknown, {status: 404})
    
                const build = Database.get(platformName, version)
    
                if (!build)
                    return new Response(error_messages.build_unknown, {status: 404})
    
                return Response.json(build, {headers})
            }
        },
        '/fxserver/build/:platform/:version/download': {
            /**
             * @param {Bun.BunRequest} request
            */
            GET(request) {
                const {platform: platformName, version} = request.params
    
                const platform = Scraper.platforms[platformName]

                if (!platform)
                    return new Response(error_messages.platform_unknown, {status: 404})
    
                const build = Database.get(platformName, version)
    
                if (!build)
                    return new Response(error_messages.build_unknown, {status: 404})
    
                return Response.redirect(Scraper.getBuildURL(platform, version, build.hash))
            }
        },
        '/fxserver/builds/:platform': {
            /**
             * @param {Bun.BunRequest} request
             */
            GET(request) {
                const {platform: platformName} = request.params

                const platform = Scraper.platforms[platformName]

                if (!platform)
                    return new Response(error_messages.platform_unknown, {status: 404})

                const url = new URL(request.url)

                const params = new URLSearchParams(url.search)

                let limit = parseInt(params.get('limit'))

                if (isNaN(limit))
                    limit = limit_max
                else if (limit < 1)
                    return new Response(error_messages.limit_min, {status: 400})
                else if (limit > limit_max)
                    return new Response(error_messages.limit_max, {status: 400})

                const after = params.get('after')

                if (after)
                    return Response.json(Database.after(platformName, after, limit), {headers})

                const before = params.get('before')

                if (before)
                    return Response.json(Database.before(platformName, before, limit), {headers})
      
                return Response.json(Database.all(platformName, limit), {headers})
            }
        }
    }
})

async function updateBuilds() {
    for (const platformName in Scraper.platforms) {
        const platform = Scraper.platforms[platformName]

        const response = await fetch(Scraper.getBuildsURL(platform))

        if (!response.ok)
            return console.error(`${response.status} - ${response.statusText}`)

        const html = await response.text()

        for (const {version, hash, date} of Scraper.parseBuilds(html))
            if (!Database.add(platformName, version, hash, date))
                break
    }
}

updateBuilds()

setInterval(updateBuilds, .5 * 36e5) // hours