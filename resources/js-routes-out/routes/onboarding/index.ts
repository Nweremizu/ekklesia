import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import churchA3247b from './church'
/**
* @see \App\Http\Controllers\OnboardingController::postRegistration
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/post-registration'
 */
export const postRegistration = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: postRegistration.url(options),
    method: 'get',
})

postRegistration.definition = {
    methods: ["get","head"],
    url: '/onboarding/post-registration',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OnboardingController::postRegistration
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/post-registration'
 */
postRegistration.url = (options?: RouteQueryOptions) => {
    return postRegistration.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::postRegistration
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/post-registration'
 */
postRegistration.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: postRegistration.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OnboardingController::postRegistration
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/post-registration'
 */
postRegistration.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: postRegistration.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OnboardingController::postRegistration
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/post-registration'
 */
    const postRegistrationForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: postRegistration.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OnboardingController::postRegistration
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/post-registration'
 */
        postRegistrationForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: postRegistration.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OnboardingController::postRegistration
 * @see app/Http/Controllers/OnboardingController.php:25
 * @route '/onboarding/post-registration'
 */
        postRegistrationForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: postRegistration.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    postRegistration.form = postRegistrationForm
/**
* @see \App\Http\Controllers\OnboardingController::church
 * @see app/Http/Controllers/OnboardingController.php:41
 * @route '/onboarding/church'
 */
export const church = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: church.url(options),
    method: 'get',
})

church.definition = {
    methods: ["get","head"],
    url: '/onboarding/church',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OnboardingController::church
 * @see app/Http/Controllers/OnboardingController.php:41
 * @route '/onboarding/church'
 */
church.url = (options?: RouteQueryOptions) => {
    return church.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::church
 * @see app/Http/Controllers/OnboardingController.php:41
 * @route '/onboarding/church'
 */
church.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: church.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OnboardingController::church
 * @see app/Http/Controllers/OnboardingController.php:41
 * @route '/onboarding/church'
 */
church.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: church.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\OnboardingController::church
 * @see app/Http/Controllers/OnboardingController.php:41
 * @route '/onboarding/church'
 */
    const churchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: church.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\OnboardingController::church
 * @see app/Http/Controllers/OnboardingController.php:41
 * @route '/onboarding/church'
 */
        churchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: church.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\OnboardingController::church
 * @see app/Http/Controllers/OnboardingController.php:41
 * @route '/onboarding/church'
 */
        churchForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: church.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    church.form = churchForm
const onboarding = {
    postRegistration: Object.assign(postRegistration, postRegistration),
church: Object.assign(church, churchA3247b),
}

export default onboarding