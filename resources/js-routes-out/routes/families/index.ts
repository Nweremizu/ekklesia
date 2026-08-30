import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import members from './members'
/**
* @see \App\Http\Controllers\FamilyController::index
 * @see app/Http/Controllers/FamilyController.php:26
 * @route '/families'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/families',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\FamilyController::index
 * @see app/Http/Controllers/FamilyController.php:26
 * @route '/families'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::index
 * @see app/Http/Controllers/FamilyController.php:26
 * @route '/families'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\FamilyController::index
 * @see app/Http/Controllers/FamilyController.php:26
 * @route '/families'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\FamilyController::index
 * @see app/Http/Controllers/FamilyController.php:26
 * @route '/families'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\FamilyController::index
 * @see app/Http/Controllers/FamilyController.php:26
 * @route '/families'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\FamilyController::index
 * @see app/Http/Controllers/FamilyController.php:26
 * @route '/families'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\FamilyController::create
 * @see app/Http/Controllers/FamilyController.php:80
 * @route '/families/create'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/families/create',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\FamilyController::create
 * @see app/Http/Controllers/FamilyController.php:80
 * @route '/families/create'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::create
 * @see app/Http/Controllers/FamilyController.php:80
 * @route '/families/create'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\FamilyController::create
 * @see app/Http/Controllers/FamilyController.php:80
 * @route '/families/create'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\FamilyController::create
 * @see app/Http/Controllers/FamilyController.php:80
 * @route '/families/create'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\FamilyController::create
 * @see app/Http/Controllers/FamilyController.php:80
 * @route '/families/create'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\FamilyController::create
 * @see app/Http/Controllers/FamilyController.php:80
 * @route '/families/create'
 */
        createForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    create.form = createForm
/**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:89
 * @route '/families'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/families',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:89
 * @route '/families'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:89
 * @route '/families'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:89
 * @route '/families'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:89
 * @route '/families'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\FamilyController::archive
 * @see app/Http/Controllers/FamilyController.php:308
 * @route '/families/{family}/archive'
 */
export const archive = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: archive.url(args, options),
    method: 'post',
})

archive.definition = {
    methods: ["post"],
    url: '/families/{family}/archive',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\FamilyController::archive
 * @see app/Http/Controllers/FamilyController.php:308
 * @route '/families/{family}/archive'
 */
archive.url = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { family: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { family: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    family: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        family: typeof args.family === 'object'
                ? args.family.id
                : args.family,
                }

    return archive.definition.url
            .replace('{family}', parsedArgs.family.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::archive
 * @see app/Http/Controllers/FamilyController.php:308
 * @route '/families/{family}/archive'
 */
archive.post = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: archive.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\FamilyController::archive
 * @see app/Http/Controllers/FamilyController.php:308
 * @route '/families/{family}/archive'
 */
    const archiveForm = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: archive.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FamilyController::archive
 * @see app/Http/Controllers/FamilyController.php:308
 * @route '/families/{family}/archive'
 */
        archiveForm.post = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: archive.url(args, options),
            method: 'post',
        })
    
    archive.form = archiveForm
/**
* @see \App\Http\Controllers\FamilyController::edit
 * @see app/Http/Controllers/FamilyController.php:179
 * @route '/families/{family}/edit'
 */
export const edit = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/families/{family}/edit',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\FamilyController::edit
 * @see app/Http/Controllers/FamilyController.php:179
 * @route '/families/{family}/edit'
 */
edit.url = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { family: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { family: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    family: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        family: typeof args.family === 'object'
                ? args.family.id
                : args.family,
                }

    return edit.definition.url
            .replace('{family}', parsedArgs.family.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::edit
 * @see app/Http/Controllers/FamilyController.php:179
 * @route '/families/{family}/edit'
 */
edit.get = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\FamilyController::edit
 * @see app/Http/Controllers/FamilyController.php:179
 * @route '/families/{family}/edit'
 */
edit.head = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\FamilyController::edit
 * @see app/Http/Controllers/FamilyController.php:179
 * @route '/families/{family}/edit'
 */
    const editForm = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\FamilyController::edit
 * @see app/Http/Controllers/FamilyController.php:179
 * @route '/families/{family}/edit'
 */
        editForm.get = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\FamilyController::edit
 * @see app/Http/Controllers/FamilyController.php:179
 * @route '/families/{family}/edit'
 */
        editForm.head = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\FamilyController::update
 * @see app/Http/Controllers/FamilyController.php:199
 * @route '/families/{family}'
 */
export const update = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/families/{family}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\FamilyController::update
 * @see app/Http/Controllers/FamilyController.php:199
 * @route '/families/{family}'
 */
update.url = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { family: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { family: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    family: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        family: typeof args.family === 'object'
                ? args.family.id
                : args.family,
                }

    return update.definition.url
            .replace('{family}', parsedArgs.family.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::update
 * @see app/Http/Controllers/FamilyController.php:199
 * @route '/families/{family}'
 */
update.put = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\FamilyController::update
 * @see app/Http/Controllers/FamilyController.php:199
 * @route '/families/{family}'
 */
    const updateForm = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FamilyController::update
 * @see app/Http/Controllers/FamilyController.php:199
 * @route '/families/{family}'
 */
        updateForm.put = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\FamilyController::show
 * @see app/Http/Controllers/FamilyController.php:105
 * @route '/families/{family}'
 */
export const show = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/families/{family}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\FamilyController::show
 * @see app/Http/Controllers/FamilyController.php:105
 * @route '/families/{family}'
 */
show.url = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { family: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { family: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    family: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        family: typeof args.family === 'object'
                ? args.family.id
                : args.family,
                }

    return show.definition.url
            .replace('{family}', parsedArgs.family.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::show
 * @see app/Http/Controllers/FamilyController.php:105
 * @route '/families/{family}'
 */
show.get = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\FamilyController::show
 * @see app/Http/Controllers/FamilyController.php:105
 * @route '/families/{family}'
 */
show.head = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\FamilyController::show
 * @see app/Http/Controllers/FamilyController.php:105
 * @route '/families/{family}'
 */
    const showForm = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\FamilyController::show
 * @see app/Http/Controllers/FamilyController.php:105
 * @route '/families/{family}'
 */
        showForm.get = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\FamilyController::show
 * @see app/Http/Controllers/FamilyController.php:105
 * @route '/families/{family}'
 */
        showForm.head = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
const families = {
    index: Object.assign(index, index),
create: Object.assign(create, create),
store: Object.assign(store, store),
archive: Object.assign(archive, archive),
members: Object.assign(members, members),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
show: Object.assign(show, show),
}

export default families