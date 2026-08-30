import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:83
 * @route '/visitors/{member}/interactions'
 */
export const store = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/visitors/{member}/interactions',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:83
 * @route '/visitors/{member}/interactions'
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
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:83
 * @route '/visitors/{member}/interactions'
 */
store.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:83
 * @route '/visitors/{member}/interactions'
 */
    const storeForm = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:83
 * @route '/visitors/{member}/interactions'
 */
        storeForm.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
const interactions = {
    store: Object.assign(store, store),
}

export default interactions