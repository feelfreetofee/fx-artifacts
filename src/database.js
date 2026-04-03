import {Database} from 'bun:sqlite'

export const database = new Database('database.sqlite')

database.run(`create table if not exists fxserver_builds (
    platform text not null,
    version integer not null,
    hash text not null,
    date integer not null,
    unique(platform, version, hash)
)`)

const add_build = database.query(`
    insert or ignore
    into fxserver_builds (platform, version, hash, date)
    values (?, ?, ?, ?)
`)

const remove_build = database.query(`
    delete from fxserver_builds
    where platform = ? and version = ?
`)

const get_build = database.query(`
    select hash, date
    from fxserver_builds
    where platform = ? and version = ?
`)

const get_builds = database.query(`
    select version, hash, date
    from fxserver_builds
    where platform = ?
    order by version desc
    limit ?
`)

const get_builds_after = database.query(`
    select version, hash, date
    from fxserver_builds
    where platform = ? and version < ?
    order by version desc
    limit ?
`)

const get_builds_before = database.query(`
    select version, hash, date
    from fxserver_builds
    where platform = ? and version > ?
    order by version desc
    limit ?
`)

/** @typedef {{hash: string, date: number}} fxserver_build_hash */
/** @typedef {{version: number} & fxserver_build_hash} fxserver_build */

/**
 * @param {string} platform
 * @param {number} version
 * @param {string} hash
 * @param {number} date
 */
export function add(platform, version, hash, date) {
    const {changes, lastInsertRowid} =
        add_build.run(platform, version, hash, date)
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
 * @returns {fxserver_build_hash?}
 */
export function get(platform, version) {
    return get_build.get(platform, version)
}

/**
 * @param {string} platform
 * @returns {fxserver_build?}
 */
export function latest(platform) {
    return get_builds.get(platform, 1)
}

/**
 * @param {string} platform
 * @param {number} limit
 * @returns {fxserver_build[]}
 */
export function all(platform, limit) {
    return get_builds.all(platform, limit)
}

/**
 * @param {string} platform
 * @param {number?} version
 * @param {number} limit
 * @returns {fxserver_build[]}
 */
export function after(platform, version, limit) {
    return get_builds_after.all(platform, version, limit)
}

/**
 * @param {string} platform
 * @param {number?} version
 * @param {number} limit
 * @returns {fxserver_build[]}
 */
export function before(platform, version, limit) {
    return get_builds_before.all(platform, version, limit)
}