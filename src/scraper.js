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
            hash,
            date: new Date(date).getTime() / 1e3
        }
}