import {serve as Serve} from 'bun'

import builds from './fxserver/builds'

Serve({
    routes: Object.assign(
        builds,
    )
})