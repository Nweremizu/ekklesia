import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import contacts from './contacts'
import stage from './stage'
import interactions from './interactions'
/**
* @see \App\Http\Controllers\VisitorPipelineController::pipeline
 * @see app/Http/Controllers/VisitorPipelineController.php:32
 * @route '/visitors/pipeline'
 */
export const pipeline = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pipeline.url(options),
    method: 'get',
})

pipeline.definition = {
    methods: ["get","head"],
    url: '/visitors/pipeline',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\VisitorPipelineController::pipeline
 * @see app/Http/Controllers/VisitorPipelineController.php:32
 * @route '/visitors/pipeline'
 */
pipeline.url = (options?: RouteQueryOptions) => {
    return pipeline.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\VisitorPipelineController::pipeline
 * @see app/Http/Controllers/VisitorPipelineController.php:32
 * @route '/visitors/pipeline'
 */
pipeline.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pipeline.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\VisitorPipelineController::pipeline
 * @see app/Http/Controllers/VisitorPipelineController.php:32
 * @route '/visitors/pipeline'
 */
pipeline.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: pipeline.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\VisitorPipelineController::pipeline
 * @see app/Http/Controllers/VisitorPipelineController.php:32
 * @route '/visitors/pipeline'
 */
    const pipelineForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: pipeline.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\VisitorPipelineController::pipeline
 * @see app/Http/Controllers/VisitorPipelineController.php:32
 * @route '/visitors/pipeline'
 */
        pipelineForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: pipeline.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\VisitorPipelineController::pipeline
 * @see app/Http/Controllers/VisitorPipelineController.php:32
 * @route '/visitors/pipeline'
 */
        pipelineForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: pipeline.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    pipeline.form = pipelineForm
/**
* @see \App\Http\Controllers\VisitorPipelineController::convert
 * @see app/Http/Controllers/VisitorPipelineController.php:69
 * @route '/visitors/{member}/convert'
 */
export const convert = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: convert.url(args, options),
    method: 'post',
})

convert.definition = {
    methods: ["post"],
    url: '/visitors/{member}/convert',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\VisitorPipelineController::convert
 * @see app/Http/Controllers/VisitorPipelineController.php:69
 * @route '/visitors/{member}/convert'
 */
convert.url = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { member: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { member: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    member: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                }

    return convert.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\VisitorPipelineController::convert
 * @see app/Http/Controllers/VisitorPipelineController.php:69
 * @route '/visitors/{member}/convert'
 */
convert.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: convert.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\VisitorPipelineController::convert
 * @see app/Http/Controllers/VisitorPipelineController.php:69
 * @route '/visitors/{member}/convert'
 */
    const convertForm = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: convert.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\VisitorPipelineController::convert
 * @see app/Http/Controllers/VisitorPipelineController.php:69
 * @route '/visitors/{member}/convert'
 */
        convertForm.post = (args: { member: string | number | { id: string | number } } | [member: string | number | { id: string | number } ] | string | number | { id: string | number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: convert.url(args, options),
            method: 'post',
        })
    
    convert.form = convertForm
const visitors = {
    pipeline: Object.assign(pipeline, pipeline),
contacts: Object.assign(contacts, contacts),
stage: Object.assign(stage, stage),
convert: Object.assign(convert, convert),
interactions: Object.assign(interactions, interactions),
}

export default visitors