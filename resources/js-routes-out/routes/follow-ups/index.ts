import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\FollowUpController::index
 * @see app/Http/Controllers/FollowUpController.php:29
 * @route '/follow-ups'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/follow-ups',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\FollowUpController::index
 * @see app/Http/Controllers/FollowUpController.php:29
 * @route '/follow-ups'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\FollowUpController::index
 * @see app/Http/Controllers/FollowUpController.php:29
 * @route '/follow-ups'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\FollowUpController::index
 * @see app/Http/Controllers/FollowUpController.php:29
 * @route '/follow-ups'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\FollowUpController::index
 * @see app/Http/Controllers/FollowUpController.php:29
 * @route '/follow-ups'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\FollowUpController::index
 * @see app/Http/Controllers/FollowUpController.php:29
 * @route '/follow-ups'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\FollowUpController::index
 * @see app/Http/Controllers/FollowUpController.php:29
 * @route '/follow-ups'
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
* @see \App\Http\Controllers\FollowUpController::store
 * @see app/Http/Controllers/FollowUpController.php:70
 * @route '/follow-ups/members/{member}'
 */
export const store = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/follow-ups/members/{member}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\FollowUpController::store
 * @see app/Http/Controllers/FollowUpController.php:70
 * @route '/follow-ups/members/{member}'
 */
store.url = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { member: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { member: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    member: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                }

    return store.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FollowUpController::store
 * @see app/Http/Controllers/FollowUpController.php:70
 * @route '/follow-ups/members/{member}'
 */
store.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\FollowUpController::store
 * @see app/Http/Controllers/FollowUpController.php:70
 * @route '/follow-ups/members/{member}'
 */
    const storeForm = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FollowUpController::store
 * @see app/Http/Controllers/FollowUpController.php:70
 * @route '/follow-ups/members/{member}'
 */
        storeForm.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\FollowUpController::update
 * @see app/Http/Controllers/FollowUpController.php:79
 * @route '/follow-ups/{followUp}'
 */
export const update = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/follow-ups/{followUp}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\FollowUpController::update
 * @see app/Http/Controllers/FollowUpController.php:79
 * @route '/follow-ups/{followUp}'
 */
update.url = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { followUp: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { followUp: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    followUp: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        followUp: typeof args.followUp === 'object'
                ? args.followUp.id
                : args.followUp,
                }

    return update.definition.url
            .replace('{followUp}', parsedArgs.followUp.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FollowUpController::update
 * @see app/Http/Controllers/FollowUpController.php:79
 * @route '/follow-ups/{followUp}'
 */
update.put = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\FollowUpController::update
 * @see app/Http/Controllers/FollowUpController.php:79
 * @route '/follow-ups/{followUp}'
 */
    const updateForm = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FollowUpController::update
 * @see app/Http/Controllers/FollowUpController.php:79
 * @route '/follow-ups/{followUp}'
 */
        updateForm.put = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\FollowUpController::complete
 * @see app/Http/Controllers/FollowUpController.php:88
 * @route '/follow-ups/{followUp}/complete'
 */
export const complete = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

complete.definition = {
    methods: ["post"],
    url: '/follow-ups/{followUp}/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\FollowUpController::complete
 * @see app/Http/Controllers/FollowUpController.php:88
 * @route '/follow-ups/{followUp}/complete'
 */
complete.url = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { followUp: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { followUp: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    followUp: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        followUp: typeof args.followUp === 'object'
                ? args.followUp.id
                : args.followUp,
                }

    return complete.definition.url
            .replace('{followUp}', parsedArgs.followUp.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FollowUpController::complete
 * @see app/Http/Controllers/FollowUpController.php:88
 * @route '/follow-ups/{followUp}/complete'
 */
complete.post = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\FollowUpController::complete
 * @see app/Http/Controllers/FollowUpController.php:88
 * @route '/follow-ups/{followUp}/complete'
 */
    const completeForm = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: complete.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FollowUpController::complete
 * @see app/Http/Controllers/FollowUpController.php:88
 * @route '/follow-ups/{followUp}/complete'
 */
        completeForm.post = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: complete.url(args, options),
            method: 'post',
        })
    
    complete.form = completeForm
/**
* @see \App\Http\Controllers\FollowUpController::destroy
 * @see app/Http/Controllers/FollowUpController.php:101
 * @route '/follow-ups/{followUp}'
 */
export const destroy = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/follow-ups/{followUp}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\FollowUpController::destroy
 * @see app/Http/Controllers/FollowUpController.php:101
 * @route '/follow-ups/{followUp}'
 */
destroy.url = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { followUp: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { followUp: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    followUp: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        followUp: typeof args.followUp === 'object'
                ? args.followUp.id
                : args.followUp,
                }

    return destroy.definition.url
            .replace('{followUp}', parsedArgs.followUp.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\FollowUpController::destroy
 * @see app/Http/Controllers/FollowUpController.php:101
 * @route '/follow-ups/{followUp}'
 */
destroy.delete = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\FollowUpController::destroy
 * @see app/Http/Controllers/FollowUpController.php:101
 * @route '/follow-ups/{followUp}'
 */
    const destroyForm = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\FollowUpController::destroy
 * @see app/Http/Controllers/FollowUpController.php:101
 * @route '/follow-ups/{followUp}'
 */
        destroyForm.delete = (args: { followUp: string | number | { id: string | number } } | [followUp: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const followUps = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
complete: Object.assign(complete, complete),
destroy: Object.assign(destroy, destroy),
}

export default followUps