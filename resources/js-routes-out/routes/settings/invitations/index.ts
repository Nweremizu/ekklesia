import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\InvitationSettingsController::update
 * @see app/Http/Controllers/Settings/InvitationSettingsController.php:21
 * @route '/settings/invitations'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/invitations',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\InvitationSettingsController::update
 * @see app/Http/Controllers/Settings/InvitationSettingsController.php:21
 * @route '/settings/invitations'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\InvitationSettingsController::update
 * @see app/Http/Controllers/Settings/InvitationSettingsController.php:21
 * @route '/settings/invitations'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\InvitationSettingsController::update
 * @see app/Http/Controllers/Settings/InvitationSettingsController.php:21
 * @route '/settings/invitations'
 */
    const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\InvitationSettingsController::update
 * @see app/Http/Controllers/Settings/InvitationSettingsController.php:21
 * @route '/settings/invitations'
 */
        updateForm.put = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const invitations = {
    update: Object.assign(update, update),
}

export default invitations