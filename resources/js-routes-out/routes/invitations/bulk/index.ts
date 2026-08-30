import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\BulkInvitationController::store
 * @see app/Http/Controllers/BulkInvitationController.php:17
 * @route '/invitations/bulk'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/invitations/bulk',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\BulkInvitationController::store
 * @see app/Http/Controllers/BulkInvitationController.php:17
 * @route '/invitations/bulk'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\BulkInvitationController::store
 * @see app/Http/Controllers/BulkInvitationController.php:17
 * @route '/invitations/bulk'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\BulkInvitationController::store
 * @see app/Http/Controllers/BulkInvitationController.php:17
 * @route '/invitations/bulk'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\BulkInvitationController::store
 * @see app/Http/Controllers/BulkInvitationController.php:17
 * @route '/invitations/bulk'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const bulk = {
    store: Object.assign(store, store),
}

export default bulk