import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::edit
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:33
 * @route '/settings/membership'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/settings/membership',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::edit
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:33
 * @route '/settings/membership'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::edit
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:33
 * @route '/settings/membership'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::edit
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:33
 * @route '/settings/membership'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::edit
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:33
 * @route '/settings/membership'
 */
    const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::edit
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:33
 * @route '/settings/membership'
 */
        editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::edit
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:33
 * @route '/settings/membership'
 */
        editForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::update
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:58
 * @route '/settings/membership'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/membership',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::update
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:58
 * @route '/settings/membership'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::update
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:58
 * @route '/settings/membership'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\MembershipSettingsController::update
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:58
 * @route '/settings/membership'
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
* @see \App\Http\Controllers\Settings\MembershipSettingsController::update
 * @see app/Http/Controllers/Settings/MembershipSettingsController.php:58
 * @route '/settings/membership'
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
const membership = {
    edit: Object.assign(edit, edit),
update: Object.assign(update, update),
}

export default membership