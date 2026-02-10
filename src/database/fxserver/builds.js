import {database} from '..'

database.run(`create table if not exists fxserver_builds (
    platform text not null,
    version integer not null,
    date integer not null,
    hash text not null,
    unique(platform, version)
)`)

const add_build = database.query(`
    insert or ignore
    into fxserver_builds (platform, version, date, hash)
    values (?, ?, ?, ?)
`)

const remove_build = database.query(`
    delete from fxserver_builds
    where platform = ? and version = ?
`)

const get_build = database.query(`
    select date, hash
    from fxserver_builds
    where platform = ? and version = ?
`)

const get_latest_build = database.query(`
    select version, date, hash
    from fxserver_builds
    where platform = ?
    order by version desc
`)

const get_latest_builds = database.query(`
    select version, date, hash
    from fxserver_builds
    where platform = ?
    order by version desc
    limit ?
`)

const get_builds_after = database.query(`
    select version, date, hash
    from fxserver_builds
    where platform = ? and version < ?
    order by version desc
    limit ?
`)

const get_builds_before = database.query(`
    select version, date, hash
    from fxserver_builds
    where platform = ? and version > ?
    order by version desc
    limit ?
`)

/** @typedef {{date: number, hash: string}} fxserver_build */

/**
 * @param {string} platform
 * @param {number} version
 * @param {number} date
 * @param {string} hash
 */
export function add(platform, version, date, hash) {
    const {changes, lastInsertRowid} =
        add_build.run(platform, version, date, hash)
    if (changes !== 0)
        return lastInsertRowid
}

/**
 * @param {string} platform
 * @param {number} version
 */
export function remove(platform, version) {
    return remove_build.run(platform, version).changes !== 0
}

/**
 * @param {string} platform
 * @param {number} version
 * @returns {fxserver_build?}
 */
export function get(platform, version) {
    return get_build.get(platform, version)
}

/**
 * @param {string} platform
 * @param {number} limit
 * @returns {(fxserver_build & {version: number})[]}
 */
export function all(platform, limit) {
    return get_latest_builds.all(platform, limit)
}

/**
 * @param {string} platform
 * @returns {(fxserver_build & {version: number})?}
 */
export function getLatest(platform) {
    return get_latest_build.get(platform)
}

/**
 * @param {string} platform
 * @param {number?} version
 * @param {number} limit
 * @returns {(fxserver_build & {version: number})[]}
 */
export function getAfter(platform, version, limit) {
    return get_builds_after.all(platform, version, limit)
}

/**
 * @param {string} platform
 * @param {number?} version
 * @param {number} limit
 * @returns {(fxserver_build & {version: number})[]}
 */
export function getBefore(platform, version, limit) {
    return get_builds_before.all(platform, version, limit)
}