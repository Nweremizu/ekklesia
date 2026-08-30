import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::download
 * @see app/Http/Controllers/Settings/DangerZoneController.php:139
 * @route '/settings/danger/exports/{exportId}/download'
 */
export const download = (args: { exportId: string | number } | [exportId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/settings/danger/exports/{exportId}/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::download
 * @see app/Http/Controllers/Settings/DangerZoneController.php:139
 * @route '/settings/danger/exports/{exportId}/download'
 */
download.url = (args: { exportId: string | number } | [exportId: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { exportId: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    exportId: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        exportId: args.exportId,
                }

    return download.definition.url
            .replace('{exportId}', parsedArgs.exportId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::download
 * @see app/Http/Controllers/Settings/DangerZoneController.php:139
 * @route '/settings/danger/exports/{exportId}/download'
 */
download.get = (args: { exportId: string | number } | [exportId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::download
 * @see app/Http/Controllers/Settings/DangerZoneController.php:139
 * @route '/settings/danger/exports/{exportId}/download'
 */
download.head = (args: { exportId: string | number } | [exportId: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Settings\DangerZoneController::download
 * @see app/Http/Controllers/Settings/DangerZoneController.php:139
 * @route '/settings/danger/exports/{exportId}/download'
 */
    const downloadForm = (args: { exportId: string | number } | [exportId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: download.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::download
 * @see app/Http/Controllers/Settings/DangerZoneController.php:139
 * @route '/settings/danger/exports/{exportId}/download'
 */
        downloadForm.get = (args: { exportId: string | number } | [exportId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::download
 * @see app/Http/Controllers/Settings/DangerZoneController.php:139
 * @route '/settings/danger/exports/{exportId}/download'
 */
        downloadForm.head = (args: { exportId: string | number } | [exportId: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    download.form = downloadForm
const exports = {
    download: Object.assign(download, download),
}

export default exports