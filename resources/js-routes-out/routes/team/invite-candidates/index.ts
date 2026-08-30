import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\TeamInvitationCandidateController::index
 * @see app/Http/Controllers/TeamInvitationCandidateController.php:17
 * @route '/team/invite-candidates'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/team/invite-candidates',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamInvitationCandidateController::index
 * @see app/Http/Controllers/TeamInvitationCandidateController.php:17
 * @route '/team/invite-candidates'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamInvitationCandidateController::index
 * @see app/Http/Controllers/TeamInvitationCandidateController.php:17
 * @route '/team/invite-candidates'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamInvitationCandidateController::index
 * @see app/Http/Controllers/TeamInvitationCandidateController.php:17
 * @route '/team/invite-candidates'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamInvitationCandidateController::index
 * @see app/Http/Controllers/TeamInvitationCandidateController.php:17
 * @route '/team/invite-candidates'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamInvitationCandidateController::index
 * @see app/Http/Controllers/TeamInvitationCandidateController.php:17
 * @route '/team/invite-candidates'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamInvitationCandidateController::index
 * @see app/Http/Controllers/TeamInvitationCandidateController.php:17
 * @route '/team/invite-candidates'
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
const inviteCandidates = {
    index: Object.assign(index, index),
}

export default inviteCandidates