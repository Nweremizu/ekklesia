import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\MemberImportController::create
 * @see app/Http/Controllers/MemberImportController.php:21
 * @route '/members/import'
 */
export const create = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})

create.definition = {
    methods: ["get","head"],
    url: '/members/import',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\MemberImportController::create
 * @see app/Http/Controllers/MemberImportController.php:21
 * @route '/members/import'
 */
create.url = (options?: RouteQueryOptions) => {
    return create.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\MemberImportController::create
 * @see app/Http/Controllers/MemberImportController.php:21
 * @route '/members/import'
 */
create.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: create.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\MemberImportController::create
 * @see app/Http/Controllers/MemberImportController.php:21
 * @route '/members/import'
 */
create.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: create.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\MemberImportController::create
 * @see app/Http/Controllers/MemberImportController.php:21
 * @route '/members/import'
 */
    const createForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: create.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\MemberImportController::create
 * @see app/Http/Controllers/MemberImportController.php:21
 * @route '/members/import'
 */
        createForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: create.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\MemberImportController::create
 * @see app/Http/Controllers/MemberImportController.php:21
 * @route '/members/import'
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
* @see \App\Http\Controllers\MemberImportController::store
 * @see app/Http/Controllers/MemberImportController.php:34
 * @route '/members/import'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/members/import',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\MemberImportController::store
 * @see app/Http/Controllers/MemberImportController.php:34
 * @route '/members/import'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\MemberImportController::store
 * @see app/Http/Controllers/MemberImportController.php:34
 * @route '/members/import'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\MemberImportController::store
 * @see app/Http/Controllers/MemberImportController.php:34
 * @route '/members/import'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\MemberImportController::store
 * @see app/Http/Controllers/MemberImportController.php:34
 * @route '/members/import'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const importMethod = {
    create: Object.assign(create, create),
store: Object.assign(store, store),
}

export default importMethod