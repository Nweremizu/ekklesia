import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:109
 * @route '/visitors/contacts'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/visitors/contacts',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:109
 * @route '/visitors/contacts'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:109
 * @route '/visitors/contacts'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:109
 * @route '/visitors/contacts'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\VisitorPipelineController::store
 * @see app/Http/Controllers/VisitorPipelineController.php:109
 * @route '/visitors/contacts'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const contacts = {
    store: Object.assign(store, store),
}

export default contacts