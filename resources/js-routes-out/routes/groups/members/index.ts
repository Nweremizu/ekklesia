import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\GroupController::attach
 * @see app/Http/Controllers/GroupController.php:236
 * @route '/groups/{group}/members'
 */
export const attach = (args: { group: string | number | { id: string | number } } | [group: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: attach.url(args, options),
    method: 'post',
})

attach.definition = {
    methods: ["post"],
    url: '/groups/{group}/members',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\GroupController::attach
 * @see app/Http/Controllers/GroupController.php:236
 * @route '/groups/{group}/members'
 */
attach.url = (args: { group: string | number | { id: string | number } } | [group: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { group: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { group: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    group: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        group: typeof args.group === 'object'
                ? args.group.id
                : args.group,
                }

    return attach.definition.url
            .replace('{group}', parsedArgs.group.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\GroupController::attach
 * @see app/Http/Controllers/GroupController.php:236
 * @route '/groups/{group}/members'
 */
attach.post = (args: { group: string | number | { id: string | number } } | [group: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: attach.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\GroupController::attach
 * @see app/Http/Controllers/GroupController.php:236
 * @route '/groups/{group}/members'
 */
    const attachForm = (args: { group: string | number | { id: string | number } } | [group: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: attach.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\GroupController::attach
 * @see app/Http/Controllers/GroupController.php:236
 * @route '/groups/{group}/members'
 */
        attachForm.post = (args: { group: string | number | { id: string | number } } | [group: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: attach.url(args, options),
            method: 'post',
        })
    
    attach.form = attachForm
/**
* @see \App\Http\Controllers\GroupController::update
 * @see app/Http/Controllers/GroupController.php:337
 * @route '/groups/{group}/members/{member}'
 */
export const update = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/groups/{group}/members/{member}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\GroupController::update
 * @see app/Http/Controllers/GroupController.php:337
 * @route '/groups/{group}/members/{member}'
 */
update.url = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    group: args[0],
                    member: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        group: typeof args.group === 'object'
                ? args.group.id
                : args.group,
                                member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                }

    return update.definition.url
            .replace('{group}', parsedArgs.group.toString())
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\GroupController::update
 * @see app/Http/Controllers/GroupController.php:337
 * @route '/groups/{group}/members/{member}'
 */
update.put = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\GroupController::update
 * @see app/Http/Controllers/GroupController.php:337
 * @route '/groups/{group}/members/{member}'
 */
    const updateForm = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\GroupController::update
 * @see app/Http/Controllers/GroupController.php:337
 * @route '/groups/{group}/members/{member}'
 */
        updateForm.put = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\GroupController::detach
 * @see app/Http/Controllers/GroupController.php:368
 * @route '/groups/{group}/members/{member}'
 */
export const detach = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: detach.url(args, options),
    method: 'delete',
})

detach.definition = {
    methods: ["delete"],
    url: '/groups/{group}/members/{member}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\GroupController::detach
 * @see app/Http/Controllers/GroupController.php:368
 * @route '/groups/{group}/members/{member}'
 */
detach.url = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    group: args[0],
                    member: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        group: typeof args.group === 'object'
                ? args.group.id
                : args.group,
                                member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                }

    return detach.definition.url
            .replace('{group}', parsedArgs.group.toString())
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\GroupController::detach
 * @see app/Http/Controllers/GroupController.php:368
 * @route '/groups/{group}/members/{member}'
 */
detach.delete = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: detach.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\GroupController::detach
 * @see app/Http/Controllers/GroupController.php:368
 * @route '/groups/{group}/members/{member}'
 */
    const detachForm = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: detach.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\GroupController::detach
 * @see app/Http/Controllers/GroupController.php:368
 * @route '/groups/{group}/members/{member}'
 */
        detachForm.delete = (args: { group: string | number | { id: string | number }, member: string | number | { id: string | number } } | [group: string | number | { id: string | number }, member: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
update: Object.assign(update, update),
detach: Object.assign(detach, detach),
}

export default members