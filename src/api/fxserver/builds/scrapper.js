import * as Builds from '../../../database/fxserver/builds'

export const endpoint = 'https://runtime.fivem.net'

/** @typedef {{path: string, filenames: string[]}} fxserver_platform */

/** @type {Object<string, fxserver_platform>} */
export const platforms = {
    win32: {
        path: 'server_windows',
        filenames: [
            'server.zip',
            'server.7z'
        ]
    },
    linux: {
        path: 'proot_linux',
        filenames: [
            'fx.tar.xz'
        ]
    }
}

/**
 * @param {fxserver_platform} platform
 */
export function getBuildsURL(platform) {
    return `${endpoint}/artifacts/fivem/build_${platform.path}/master`
}

/**
 * @param {fxserver_platform} platform
 * @param {string} version
 * @param {string} hash
 * @param {string?} filename
 */
export function getBuildURL(platform, version, hash, filename) {
    if (!platform.filenames.includes(filename))
        [filename] = platform.filenames
    return `${getBuildsURL(platform)}/${version}-${hash}/${filename}`
}

/**
 * @param {string} html
 */
export function* parseBuilds(html) {
    const iterator = html.matchAll(/panel-block (?: is-active)?" href="\.\/[^-]+-([^"]+)\/[^"]+"[^^\d]+(\d+)[^^\d]+([^\n]+)/gs)
    for (const [, hash, version, date] of iterator)
        yield {
            version,
            date: new Date(date).getTime() / 1e3,
            hash
        }
}

/**
 * @param {string} platform
 */
export async function updateBuilds(platformName) {
    const platform = platforms[platformName]

    if (!platform?.path) return

    const response = await fetch(getBuildsURL(platform))

    if (!response?.ok)
        throw new Error(`${response.status} - ${response.statusText}`)

    const html = await response.text()

    for (const {version, date, hash} of parseBuilds(html))
        if (!Builds.add(platformName, version, date, hash))
            break
}

async function updateAllBuilds() {
    for (const platform in platforms)
        await updateBuilds(platform)
}

updateAllBuilds()

setInterval(updateAllBuilds, .5 * 36e5) // hours