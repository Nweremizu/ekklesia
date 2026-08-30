import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\FamilyController::attach
 * @see app/Http/Controllers/FamilyController.php:211
 * @route '/families/{family}/members'
 */
export const attach = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: attach.url(args, options),
    method: 'post',
})

attach.definition = {
    methods: ["post"],
    url: '/families/{family}/members',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\FamilyController::attach
 * @see app/Http/Controllers/FamilyController.php:211
 * @route '/families/{family}/members'
 */
attach.url = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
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

    return attach.definition.url
            .replace('{family}', parsedArgs.family.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::attach
 * @see app/Http/Controllers/FamilyController.php:211
 * @route '/families/{family}/members'
 */
attach.post = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: attach.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\FamilyController::attach
 * @see app/Http/Controllers/FamilyController.php:211
 * @route '/families/{family}/members'
 */
    const attachForm = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: attach.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FamilyController::attach
 * @see app/Http/Controllers/FamilyController.php:211
 * @route '/families/{family}/members'
 */
        attachForm.post = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: attach.url(args, options),
            method: 'post',
        })
    
    attach.form = attachForm
/**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:246
 * @route '/families/{family}/members/store'
 */
export const store = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/families/{family}/members/store',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:246
 * @route '/families/{family}/members/store'
 */
store.url = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{family}', parsedArgs.family.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:246
 * @route '/families/{family}/members/store'
 */
store.post = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:246
 * @route '/families/{family}/members/store'
 */
    const storeForm = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FamilyController::store
 * @see app/Http/Controllers/FamilyController.php:246
 * @route '/families/{family}/members/store'
 */
        storeForm.post = (args: { family: string | number | { id: string | number } } | [family: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\FamilyController::detach
 * @see app/Http/Controllers/FamilyController.php:285
 * @route '/families/{family}/members/{member}'
 */
export const detach = (args: { family: string | number | { id: string | number }, member: string | number | { id: string | number } } | [family: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: detach.url(args, options),
    method: 'delete',
})

detach.definition = {
    methods: ["delete"],
    url: '/families/{family}/members/{member}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\FamilyController::detach
 * @see app/Http/Controllers/FamilyController.php:285
 * @route '/families/{family}/members/{member}'
 */
detach.url = (args: { family: string | number | { id: string | number }, member: string | number | { id: string | number } } | [family: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    family: args[0],
                    member: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        family: typeof args.family === 'object'
                ? args.family.id
                : args.family,
                                member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                }

    return detach.definition.url
            .replace('{family}', parsedArgs.family.toString())
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FamilyController::detach
 * @see app/Http/Controllers/FamilyController.php:285
 * @route '/families/{family}/members/{member}'
 */
detach.delete = (args: { family: string | number | { id: string | number }, member: string | number | { id: string | number } } | [family: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: detach.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\FamilyController::detach
 * @see app/Http/Controllers/FamilyController.php:285
 * @route '/families/{family}/members/{member}'
 */
    const detachForm = (args: { family: string | number | { id: string | number }, member: string | number | { id: string | number } } | [family: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: detach.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FamilyController::detach
 * @see app/Http/Controllers/FamilyController.php:285
 * @route '/families/{family}/members/{member}'
 */
        detachForm.delete = (args: { family: string | number | { id: string | number }, member: string | number | { id: string | number } } | [family: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: detach.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    detach.form = detachForm
const members = {
    attach: Object.assign(attach, attach),
store: Object.assign(store, store),
detach: Object.assign(detach, detach),
}

export default members