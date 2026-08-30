import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::edit
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:40
 * @route '/settings/organization'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/settings/organization',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::edit
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:40
 * @route '/settings/organization'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::edit
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:40
 * @route '/settings/organization'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::edit
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:40
 * @route '/settings/organization'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::edit
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:40
 * @route '/settings/organization'
 */
    const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::edit
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:40
 * @route '/settings/organization'
 */
        editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::edit
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:40
 * @route '/settings/organization'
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
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::update
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:70
 * @route '/settings/organization'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/organization',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::update
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:70
 * @route '/settings/organization'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::update
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:70
 * @route '/settings/organization'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::update
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:70
 * @route '/settings/organization'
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
* @see \App\Http\Controllers\Settings\OrganizationSettingsController::update
 * @see app/Http/Controllers/Settings/OrganizationSettingsController.php:70
 * @route '/settings/organization'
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
const organization = {
    edit: Object.assign(edit, edit),
update: Object.assign(update, update),
}

export default organization