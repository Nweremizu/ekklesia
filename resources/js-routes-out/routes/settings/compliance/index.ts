import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::edit
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:39
 * @route '/settings/compliance'
 */
export const edit = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/settings/compliance',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::edit
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:39
 * @route '/settings/compliance'
 */
edit.url = (options?: RouteQueryOptions) => {
    return edit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::edit
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:39
 * @route '/settings/compliance'
 */
edit.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::edit
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:39
 * @route '/settings/compliance'
 */
edit.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::edit
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:39
 * @route '/settings/compliance'
 */
    const editForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::edit
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:39
 * @route '/settings/compliance'
 */
        editForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::edit
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:39
 * @route '/settings/compliance'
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
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::update
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:77
 * @route '/settings/compliance'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/settings/compliance',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::update
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:77
 * @route '/settings/compliance'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::update
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:77
 * @route '/settings/compliance'
 */
update.put = (options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::update
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:77
 * @route '/settings/compliance'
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
* @see \App\Http\Controllers\Settings\ComplianceSettingsController::update
 * @see app/Http/Controllers/Settings/ComplianceSettingsController.php:77
 * @route '/settings/compliance'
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
const compliance = {
    edit: Object.assign(edit, edit),
update: Object.assign(update, update),
}

export default compliance