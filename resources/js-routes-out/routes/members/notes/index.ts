import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\MemberController::store
 * @see app/Http/Controllers/MemberController.php:397
 * @route '/members/{member}/notes'
 */
export const store = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/members/{member}/notes',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\MemberController::store
 * @see app/Http/Controllers/MemberController.php:397
 * @route '/members/{member}/notes'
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
* @see \App\Http\Controllers\MemberController::store
 * @see app/Http/Controllers/MemberController.php:397
 * @route '/members/{member}/notes'
 */
store.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\MemberController::store
 * @see app/Http/Controllers/MemberController.php:397
 * @route '/members/{member}/notes'
 */
    const storeForm = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MemberController::store
 * @see app/Http/Controllers/MemberController.php:397
 * @route '/members/{member}/notes'
 */
        storeForm.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\MemberController::update
 * @see app/Http/Controllers/MemberController.php:419
 * @route '/members/{member}/notes/{note}'
 */
export const update = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/members/{member}/notes/{note}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\MemberController::update
 * @see app/Http/Controllers/MemberController.php:419
 * @route '/members/{member}/notes/{note}'
 */
update.url = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    member: args[0],
                    note: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                                note: typeof args.note === 'object'
                ? args.note.id
                : args.note,
                }

    return update.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace('{note}', parsedArgs.note.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MemberController::update
 * @see app/Http/Controllers/MemberController.php:419
 * @route '/members/{member}/notes/{note}'
 */
update.put = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\MemberController::update
 * @see app/Http/Controllers/MemberController.php:419
 * @route '/members/{member}/notes/{note}'
 */
    const updateForm = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MemberController::update
 * @see app/Http/Controllers/MemberController.php:419
 * @route '/members/{member}/notes/{note}'
 */
        updateForm.put = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\MemberController::destroy
 * @see app/Http/Controllers/MemberController.php:442
 * @route '/members/{member}/notes/{note}'
 */
export const destroy = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/members/{member}/notes/{note}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\MemberController::destroy
 * @see app/Http/Controllers/MemberController.php:442
 * @route '/members/{member}/notes/{note}'
 */
destroy.url = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    member: args[0],
                    note: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                                note: typeof args.note === 'object'
                ? args.note.id
                : args.note,
                }

    return destroy.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace('{note}', parsedArgs.note.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\MemberController::destroy
 * @see app/Http/Controllers/MemberController.php:442
 * @route '/members/{member}/notes/{note}'
 */
destroy.delete = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\MemberController::destroy
 * @see app/Http/Controllers/MemberController.php:442
 * @route '/members/{member}/notes/{note}'
 */
    const destroyForm = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MemberController::destroy
 * @see app/Http/Controllers/MemberController.php:442
 * @route '/members/{member}/notes/{note}'
 */
        destroyForm.delete = (args: { member: string | number | { id: string | number }, note: string | number | { id: string | number } } | [member: string | number | { id: string | number }, note: string | number | { id: string | number } ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const notes = {
    store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default notes