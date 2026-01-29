import {file as File, write as Write, serve as Serve} from 'bun'

const endpoint = 'https://runtime.fivem.net'

const platforms = {
    win32: {
        file: File(`${import.meta.dirname}/win32.json`),
        path: 'server_windows'
    },
    linux: {
        file: File(`${import.meta.dirname}/linux.json`),
        path: 'proot_linux'
    }
}

function formatVersion(url, download, date) {
    return {
        download: `${url}/${download}`,
        date: new Date(date).getTime() / 1e5
    }
}

async function updatePlatform({path, file}) {
    const url = `${endpoint}/artifacts/fivem/build_${path}/master`

    const response = await fetch(url)
        .catch(error => error)

    if (!response?.ok)
        return console.error(
            '[UPDATE FAILED]',
            response instanceof Response
            ? `${response.status} - ${response.statusText}`
            : response.message
        )

    const html = await response.text()

    const [recommended, optional] = html.match(/(?<=\()\d+(?=\))/g)

    const iterator = html.matchAll(/panel-block (?: is-active)?" href="\.\/([^"]+)"[^^\d]+(\d+)[^^\d]+([^\s]+)/gs)

    const {value: [, download, version, date]} = iterator.next()

    const data = {
        recommended,
        optional,
        lastest: version,
        versions: {}
    }

    data.versions[data.lastest = version] = formatVersion(url, download, date)

    for (const [, download, version, date] of iterator)
        data.versions[version] = formatVersion(url, download, date)

    await Write(file, JSON.stringify(data))

    console.log('[UPDATE SUCCESS]', file.name, Date.now())
}

function updatePlatforms() {
    for (const platform in platforms)
        updatePlatform(platforms[platform])
}

updatePlatforms()

setInterval(updatePlatforms, 24 * 36e5) // hours

const routes = {}

for (const platform in platforms)
    routes[`/artifacts/${platform}`] = platforms[platform].file

Serve({
    routes,
    error(error) {
        return new Response(error.message, {status: 500})
    }
})
