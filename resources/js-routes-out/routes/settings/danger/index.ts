import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
import exports from './exports'
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::transfer
 * @see app/Http/Controllers/Settings/DangerZoneController.php:42
 * @route '/settings/danger/transfer-ownership'
 */
export const transfer = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(options),
    method: 'post',
})

transfer.definition = {
    methods: ["post"],
    url: '/settings/danger/transfer-ownership',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::transfer
 * @see app/Http/Controllers/Settings/DangerZoneController.php:42
 * @route '/settings/danger/transfer-ownership'
 */
transfer.url = (options?: RouteQueryOptions) => {
    return transfer.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::transfer
 * @see app/Http/Controllers/Settings/DangerZoneController.php:42
 * @route '/settings/danger/transfer-ownership'
 */
transfer.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: transfer.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\DangerZoneController::transfer
 * @see app/Http/Controllers/Settings/DangerZoneController.php:42
 * @route '/settings/danger/transfer-ownership'
 */
    const transferForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: transfer.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::transfer
 * @see app/Http/Controllers/Settings/DangerZoneController.php:42
 * @route '/settings/danger/transfer-ownership'
 */
        transferForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: transfer.url(options),
            method: 'post',
        })
    
    transfer.form = transferForm
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::changeSlug
 * @see app/Http/Controllers/Settings/DangerZoneController.php:82
 * @route '/settings/danger/change-slug'
 */
export const changeSlug = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: changeSlug.url(options),
    method: 'post',
})

changeSlug.definition = {
    methods: ["post"],
    url: '/settings/danger/change-slug',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::changeSlug
 * @see app/Http/Controllers/Settings/DangerZoneController.php:82
 * @route '/settings/danger/change-slug'
 */
changeSlug.url = (options?: RouteQueryOptions) => {
    return changeSlug.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::changeSlug
 * @see app/Http/Controllers/Settings/DangerZoneController.php:82
 * @route '/settings/danger/change-slug'
 */
changeSlug.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: changeSlug.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\DangerZoneController::changeSlug
 * @see app/Http/Controllers/Settings/DangerZoneController.php:82
 * @route '/settings/danger/change-slug'
 */
    const changeSlugForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: changeSlug.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::changeSlug
 * @see app/Http/Controllers/Settings/DangerZoneController.php:82
 * @route '/settings/danger/change-slug'
 */
        changeSlugForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: changeSlug.url(options),
            method: 'post',
        })
    
    changeSlug.form = changeSlugForm
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::deleteMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:111
 * @route '/settings/danger/church'
 */
export const deleteMethod = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(options),
    method: 'delete',
})

deleteMethod.definition = {
    methods: ["delete"],
    url: '/settings/danger/church',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::deleteMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:111
 * @route '/settings/danger/church'
 */
deleteMethod.url = (options?: RouteQueryOptions) => {
    return deleteMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::deleteMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:111
 * @route '/settings/danger/church'
 */
deleteMethod.delete = (options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\Settings\DangerZoneController::deleteMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:111
 * @route '/settings/danger/church'
 */
    const deleteMethodForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deleteMethod.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::deleteMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:111
 * @route '/settings/danger/church'
 */
        deleteMethodForm.delete = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deleteMethod.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deleteMethod.form = deleteMethodForm
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::archive
 * @see app/Http/Controllers/Settings/DangerZoneController.php:30
 * @route '/settings/danger/archive'
 */
export const archive = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: archive.url(options),
    method: 'post',
})

archive.definition = {
    methods: ["post"],
    url: '/settings/danger/archive',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::archive
 * @see app/Http/Controllers/Settings/DangerZoneController.php:30
 * @route '/settings/danger/archive'
 */
archive.url = (options?: RouteQueryOptions) => {
    return archive.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::archive
 * @see app/Http/Controllers/Settings/DangerZoneController.php:30
 * @route '/settings/danger/archive'
 */
archive.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: archive.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\DangerZoneController::archive
 * @see app/Http/Controllers/Settings/DangerZoneController.php:30
 * @route '/settings/danger/archive'
 */
    const archiveForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: archive.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::archive
 * @see app/Http/Controllers/Settings/DangerZoneController.php:30
 * @route '/settings/danger/archive'
 */
        archiveForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: archive.url(options),
            method: 'post',
        })
    
    archive.form = archiveForm
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::exportMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:129
 * @route '/settings/danger/export'
 */
export const exportMethod = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: exportMethod.url(options),
    method: 'post',
})

exportMethod.definition = {
    methods: ["post"],
    url: '/settings/danger/export',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::exportMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:129
 * @route '/settings/danger/export'
 */
exportMethod.url = (options?: RouteQueryOptions) => {
    return exportMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::exportMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:129
 * @route '/settings/danger/export'
 */
exportMethod.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: exportMethod.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\DangerZoneController::exportMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:129
 * @route '/settings/danger/export'
 */
    const exportMethodForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: exportMethod.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::exportMethod
 * @see app/Http/Controllers/Settings/DangerZoneController.php:129
 * @route '/settings/danger/export'
 */
        exportMethodForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: exportMethod.url(options),
            method: 'post',
        })
    
    exportMethod.form = exportMethodForm
/**
* @see \App\Http\Controllers\Settings\DangerZoneController::resetDemo
 * @see app/Http/Controllers/Settings/DangerZoneController.php:165
 * @route '/settings/danger/reset-demo-data'
 */
export const resetDemo = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetDemo.url(options),
    method: 'post',
})

resetDemo.definition = {
    methods: ["post"],
    url: '/settings/danger/reset-demo-data',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::resetDemo
 * @see app/Http/Controllers/Settings/DangerZoneController.php:165
 * @route '/settings/danger/reset-demo-data'
 */
resetDemo.url = (options?: RouteQueryOptions) => {
    return resetDemo.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\DangerZoneController::resetDemo
 * @see app/Http/Controllers/Settings/DangerZoneController.php:165
 * @route '/settings/danger/reset-demo-data'
 */
resetDemo.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: resetDemo.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Settings\DangerZoneController::resetDemo
 * @see app/Http/Controllers/Settings/DangerZoneController.php:165
 * @route '/settings/danger/reset-demo-data'
 */
    const resetDemoForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: resetDemo.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Settings\DangerZoneController::resetDemo
 * @see app/Http/Controllers/Settings/DangerZoneController.php:165
 * @route '/settings/danger/reset-demo-data'
 */
        resetDemoForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: resetDemo.url(options),
            method: 'post',
        })
    
    resetDemo.form = resetDemoForm
const danger = {
    transfer: Object.assign(transfer, transfer),
changeSlug: Object.assign(changeSlug, changeSlug),
delete: Object.assign(deleteMethod, deleteMethod),
archive: Object.assign(archive, archive),
export: Object.assign(exportMethod, exportMethod),
exports: Object.assign(exports, exports),
resetDemo: Object.assign(resetDemo, resetDemo),
}

export default danger