import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import organization from './organization'
import localization from './localization'
import services from './services'
import membership from './membership'
import groups from './groups'
import roles from './roles'
import compliance from './compliance'
import appearance from './appearance'
import invitations from './invitations'
import danger from './danger'
/**
* @see \App\Http\Controllers\Settings\SettingsController::index
 * @see app/Http/Controllers/Settings/SettingsController.php:12
 * @route '/settings'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/settings',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\SettingsController::index
 * @see app/Http/Controllers/Settings/SettingsController.php:12
 * @route '/settings'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\SettingsController::index
 * @see app/Http/Controllers/Settings/SettingsController.php:12
 * @route '/settings'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\SettingsController::index
 * @see app/Http/Controllers/Settings/SettingsController.php:12
 * @route '/settings'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\SettingsController::index
 * @see app/Http/Controllers/Settings/SettingsController.php:12
 * @route '/settings'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\SettingsController::index
 * @see app/Http/Controllers/Settings/SettingsController.php:12
 * @route '/settings'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\SettingsController::index
 * @see app/Http/Controllers/Settings/SettingsController.php:12
 * @route '/settings'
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
const settings = {
    index: Object.assign(index, index),
organization: Object.assign(organization, organization),
localization: Object.assign(localization, localization),
services: Object.assign(services, services),
membership: Object.assign(membership, membership),
groups: Object.assign(groups, groups),
roles: Object.assign(roles, roles),
compliance: Object.assign(compliance, compliance),
appearance: Object.assign(appearance, appearance),
invitations: Object.assign(invitations, invitations),
danger: Object.assign(danger, danger),
}

export default settings